<script setup lang="ts">
import { h } from "vue";
import type { TableColumn } from "@nuxt/ui";
import type { RecipeResponse } from "#shared/types";

definePageMeta({ layout: "admin", pageTransition: false });
useSeoMeta({ title: "Recipes · Chongkran admin" });

const toast = useToast();
const router = useRouter();
const route = useRoute();

const page = ref(Math.max(1, Number(route.query.page) || 1));
const limitOptions = [
  { label: "10", value: 10 },
  { label: "25", value: 25 },
  { label: "50", value: 50 },
  { label: "100", value: 100 },
];
const limit = ref(
  limitOptions.some((o) => o.value === Number(route.query.limit)) ? Number(route.query.limit) : 10,
);
const search = ref(typeof route.query.search === "string" ? route.query.search : "");
const debouncedSearch = refDebounced(search, 250);
const statusFilterOptions = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];
const statusQuery = typeof route.query.status === "string" ? route.query.status : "";
const statusFilter = ref(
  statusFilterOptions.some((o) => o.value === statusQuery) ? statusQuery : "all",
);

watch([limit, debouncedSearch, statusFilter], () => {
  page.value = 1;
});
watch([page, limit, debouncedSearch, statusFilter], () => {
  void router.replace({
    query: {
      page: page.value > 1 ? page.value : undefined,
      limit: limit.value !== 10 ? limit.value : undefined,
      search: debouncedSearch.value || undefined,
      status: statusFilter.value !== "all" ? statusFilter.value : undefined,
    },
  });
});

const offset = computed(() => (page.value - 1) * limit.value);

const {
  data: recipesData,
  pending,
  refresh,
} = await useFetch("/api/recipes", {
  query: {
    offset,
    limit,
    search: debouncedSearch,
    status: statusFilter,
    scope: "admin",
  },
});

const total = computed(() =>
  isSuccessResponse(recipesData.value) ? (recipesData.value.meta?.total ?? 0) : 0,
);
const recipes = computed(() => recipesData.value?.data ?? []);

const confirmModal = ref(false);
const confirmAction = ref<{ id: string; action: string; label: string } | null>(null);

const UBadge = resolveComponent("UBadge");
const UButton = resolveComponent("UButton");
const UDropdownMenu = resolveComponent("UDropdownMenu");
const UAvatar = resolveComponent("UAvatar");
const NuxtLink = resolveComponent("NuxtLink");

function difficultyColor(d: string) {
  if (d === "easy") return "success";
  if (d === "medium") return "warning";
  return "error";
}

function statusColor(s?: string) {
  if (s === "approved") return "success";
  if (s === "rejected") return "error";
  return "warning";
}

const columns: TableColumn<RecipeResponse>[] = [
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) =>
      h(UAvatar, {
        src: row.original.image,
        alt: row.original.title,
        size: "sm",
        icon: "i-lucide:image",
      }),
    meta: { class: { td: "w-12" } },
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) =>
      h(
        NuxtLink,
        {
          to: `/recipes/${row.original.id}`,
          class:
            "font-medium text-default hover:text-primary motion-safe:transition-colors hover:underline",
        },
        row.original.title,
      ),
  },
  {
    accessorKey: "authorName",
    header: "Author",
  },
  {
    accessorKey: "difficulty",
    header: "Difficulty",
    cell: ({ row }) =>
      h(UBadge, {
        label: row.original.difficulty,
        color: difficultyColor(row.original.difficulty),
        variant: "subtle",
        size: "sm",
      }),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) =>
      h(UBadge, {
        label: row.original.status ?? "pending",
        color: statusColor(row.original.status),
        variant: "subtle",
        size: "sm",
        class: "capitalize",
      }),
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
                label: "View",
                icon: "i-lucide:eye",
                onSelect: () => router.push(`/recipes/${row.original.id}`),
              },
            ],
            [
              {
                label: "Approve",
                icon: "i-lucide:check",
                onSelect: () =>
                  openConfirm(row.original.id, "approved", `Approve "${row.original.title}"?`),
              },
              {
                label: "Reject",
                icon: "i-lucide:x",
                color: "warning",
                onSelect: () =>
                  openConfirm(row.original.id, "rejected", `Reject "${row.original.title}"?`),
              },
            ],
            [
              {
                label: "Delete",
                icon: "i-lucide:trash",
                color: "error",
                onSelect: () =>
                  openConfirm(row.original.id, "delete", `Delete "${row.original.title}"?`),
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
              "aria-label": "Recipe actions",
            }),
        },
      ),
    meta: { class: { td: "w-10" } },
  },
];

function openConfirm(id: string, action: string, label: string) {
  confirmAction.value = { id, action, label };
  confirmModal.value = true;
}

async function executeAction() {
  if (!confirmAction.value) return;

  try {
    const { id, action } = confirmAction.value;

    if (action === "delete") {
      const res = await $fetch<ApiResponse<RecipeResponse>>(`/api/recipes/${id}`, {
        method: "DELETE",
      });
      if (res.status.code === ApiResponseCode.Success) {
        toast.add({
          title: "Recipe deleted",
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
    } else {
      const res = await $fetch<ApiResponse<RecipeResponse>>(
        `/api/recipes/update-status?id=${id}&status=${action}`,
        {
          method: "PUT",
        },
      );
      if (res.status.code === ApiResponseCode.Success) {
        toast.add({
          title: `Recipe ${action}`,
          color: action === "approved" ? "success" : "warning",
          icon: action === "approved" ? "i-lucide-check-circle" : "i-lucide:x-circle",
        });
      } else {
        toast.add({
          title: "Action failed",
          description: res.status.message,
          color: "error",
          icon: "i-lucide-alert-circle",
        });
      }
    }

    await refresh();
  } catch {
    toast.add({
      title: "Action failed",
      description: "Something went wrong.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  } finally {
    confirmModal.value = false;
    confirmAction.value = null;
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <AdminPageHeader
        title="Recipes"
        eyebrow="Moderation & catalog"
        :total="total"
        total-label="recipes"
        :loading="pending"
      >
        <template #toolbar>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Search recipes"
            size="md"
            class="min-w-0 flex-1 sm:max-w-xs"
          />
          <USelect
            v-model="statusFilter"
            :items="statusFilterOptions"
            size="md"
            class="w-40"
            aria-label="Filter by status"
          />
        </template>
      </AdminPageHeader>
    </template>

    <template #body>
      <AdminTableCard
        v-model:page="page"
        v-model:limit="limit"
        :total="total"
        :limit-options="limitOptions"
      >
        <UTable :data="recipes" :columns="columns" :loading="pending">
          <template #empty>
            <div class="flex flex-col items-center justify-center py-6 gap-3">
              <UIcon name="i-lucide:chef-hat" class="size-10 text-muted" />
              <p class="text-sm text-muted">No recipes found.</p>
              <UButton
                v-if="search || statusFilter !== 'all'"
                label="Reset filters"
                color="neutral"
                variant="outline"
                size="sm"
                @click="
                  search = '';
                  statusFilter = 'all';
                "
              />
              <UButton
                v-else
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
            <UButton
              :label="
                confirmAction?.action === 'delete'
                  ? 'Delete'
                  : confirmAction?.action === 'approved'
                    ? 'Approve'
                    : 'Reject'
              "
              :color="
                confirmAction?.action === 'delete' || confirmAction?.action === 'rejected'
                  ? 'error'
                  : 'success'
              "
              @click="executeAction"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
