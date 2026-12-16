<script setup lang="ts">
import { h } from "vue";
import type { TableColumn } from "@nuxt/ui";
import type { ShoppingListResponse } from "#shared/types";

definePageMeta({ layout: "admin", pageTransition: false });
useSeoMeta({ title: "Shopping lists · Chongkran admin" });

const toast = useToast();

const page = ref(1);
const limit = ref(10);
const limitOptions = [
  { label: "10", value: 10 },
  { label: "25", value: 25 },
  { label: "50", value: 50 },
  { label: "100", value: 100 },
];

watch(limit, () => {
  page.value = 1;
});

const offset = computed(() => (page.value - 1) * limit.value);

const {
  data: shoppingListsData,
  pending,
  refresh,
} = await useFetch("/api/admin/shopping-lists", {
  query: {
    offset,
    limit,
  },
});

const total = computed(() =>
  isSuccessResponse(shoppingListsData.value) ? (shoppingListsData.value.meta?.total ?? 0) : 0,
);
const shoppingLists = computed(() => shoppingListsData.value?.data ?? []);

function resolveOwnerName(list: ShoppingListResponse) {
  if (list.userName) return list.userName;
  if (list.user) {
    const name = `${list.user.firstName ?? ""} ${list.user.lastName ?? ""}`.trim();
    if (name) return name;
  }
  return list.userId || "Unknown user";
}

function resolveOwnerEmail(list: ShoppingListResponse) {
  return list.userEmail ?? list.user?.email ?? "";
}

function resolveOwnerAvatar(list: ShoppingListResponse) {
  return list.userAvatar ?? list.user?.avatar;
}

const UAvatar = resolveComponent("UAvatar");
const UButton = resolveComponent("UButton");
const UDropdownMenu = resolveComponent("UDropdownMenu");

const table = useTemplateRef("table");
const columnFilters = ref([]);

const confirmModal = ref(false);
const confirmAction = ref<{ id: string; label: string } | null>(null);

function openConfirm(id: string, label: string) {
  confirmAction.value = { id, label };
  confirmModal.value = true;
}

async function executeAction() {
  if (!confirmAction.value) return;

  try {
    const res = await $fetch<ApiResponse<string>>(
      `/api/admin/shopping-lists/${confirmAction.value.id}`,
      {
        method: "DELETE",
      },
    );

    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: "Shopping list deleted",
        color: "success",
        icon: "i-lucide-check-circle",
      });
    } else {
      toast.add({
        title: "Delete failed",
        description: res.status.message,
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }

    await refresh();
  } catch {
    toast.add({
      title: "Delete failed",
      description: "Something went wrong.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  } finally {
    confirmModal.value = false;
    confirmAction.value = null;
  }
}

const columns: TableColumn<ShoppingListResponse>[] = [
  {
    accessorKey: "userId",
    header: "Owner",
    cell: ({ row }) => {
      const name = resolveOwnerName(row.original);
      const email = resolveOwnerEmail(row.original);

      return h("div", { class: "flex items-center gap-3" }, [
        h(UAvatar, {
          src: resolveOwnerAvatar(row.original),
          alt: name,
          size: "sm",
          icon: "i-lucide:user",
        }),
        h("div", [
          h("p", { class: "font-medium text-default" }, name),
          email ? h("p", { class: "text-xs text-muted" }, email) : null,
        ]),
      ]);
    },
  },
  {
    accessorKey: "items",
    header: "Items",
    cell: ({ row }) => String(row.original.items?.length ?? 0),
  },
  {
    id: "purchased",
    header: "Purchased",
    cell: ({ row }) => String((row.original.items ?? []).filter(({ checked }) => checked).length),
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) =>
      h(
        UDropdownMenu,
        {
          items: [
            [
              {
                label: "Delete",
                icon: "i-lucide:trash",
                color: "error",
                onSelect: () =>
                  openConfirm(
                    row.original.id,
                    `Delete shopping list for "${resolveOwnerName(row.original)}"?`,
                  ),
              },
            ],
          ],
        },
        {
          default: () =>
            h(UButton, {
              icon: "i-lucide:ellipsis",
              color: "neutral",
              variant: "ghost",
              "aria-label": "Shopping list actions",
            }),
        },
      ),
    meta: { class: { td: "w-10" } },
  },
];
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <AdminPageHeader
        title="Shopping"
        accent="lists"
        eyebrow="Saved baskets"
        :total="total"
        total-label="lists"
        :loading="pending"
      />
    </template>

    <template #body>
      <AdminTableCard
        v-model:page="page"
        v-model:limit="limit"
        :total="total"
        :limit-options="limitOptions"
      >
        <UTable
          ref="table"
          v-model:column-filters="columnFilters"
          :data="shoppingLists"
          :columns="columns"
          :loading="pending"
        >
          <template #empty>
            <div class="flex flex-col items-center justify-center py-6 gap-3">
              <UIcon name="i-lucide:shopping-basket" class="size-10 text-muted" />
              <p class="text-sm text-muted">No shopping lists found.</p>
              <UButton
                label="Refresh"
                color="neutral"
                variant="outline"
                size="sm"
                @click="refresh()"
              />
            </div>
          </template>
        </UTable>
      </AdminTableCard>

      <UModal
        v-model:open="confirmModal"
        title="Confirm action"
        :description="confirmAction?.label"
      >
        <template #footer>
          <div class="flex w-full justify-end gap-3">
            <UButton label="Cancel" color="neutral" variant="ghost" @click="confirmModal = false" />
            <UButton label="Delete" color="error" @click="executeAction" />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
