<script lang="ts" setup>
import type { ShoppingItem } from "#shared/types";

const toast = useToast();
const requestFetch = useRequestFetch();

const {
  data: shoppingList,
  pending,
  refresh,
} = await useAsyncData("shopping-list", async () => {
  const res = await requestFetch("/api/shopping-lists");
  if (isSuccessResponse(res)) return res.data;
  return null;
});

const items = computed(() => shoppingList.value?.items ?? []);
const checkedCount = computed(() => items.value.filter((i) => i.checked).length);
const recipeCount = computed(() => {
  const ids = new Set<string>();
  for (const item of items.value) {
    for (const recipe of item.source?.recipes ?? []) ids.add(recipe.id);
  }
  return ids.size;
});

type ViewFilter = "all" | "active" | "purchased";

const search = ref("");
const viewFilter = ref<ViewFilter>("all");

const indexedItems = computed(() => items.value.map((item, index) => ({ item, index })));
const filteredRows = computed(() => {
  const term = search.value.trim().toLowerCase();
  if (!term) return indexedItems.value;
  return indexedItems.value.filter(
    ({ item }) =>
      item.name.toLowerCase().includes(term) ||
      item.quantity.toLowerCase().includes(term) ||
      item.source?.recipes.some((r) => r.title.toLowerCase().includes(term)),
  );
});
const toBuyRows = computed(() => filteredRows.value.filter(({ item }) => !item.checked));
const purchasedRows = computed(() => filteredRows.value.filter(({ item }) => item.checked));

const viewFilters = computed<{ value: ViewFilter; label: string; count: number }[]>(() => [
  { value: "all", label: "All", count: filteredRows.value.length },
  { value: "active", label: "To buy", count: toBuyRows.value.length },
  { value: "purchased", label: "Purchased", count: purchasedRows.value.length },
]);

const confirmModal = ref(false);
const saving = ref(false);

async function updateItems(updatedItems: ShoppingItem[]) {
  if (saving.value) return false;
  saving.value = true;
  try {
    const current = shoppingList.value;
    const result = await $fetch<ApiResponse<ShoppingListResponse>>("/api/shopping-lists", {
      method: current ? "PATCH" : "POST",
      body: { items: updatedItems, ...(current ? { previousItems: current.items } : {}) },
    });
    if (!isSuccessResponse(result)) {
      toast.add({
        title: result.status.message || "Couldn’t update the shopping list",
        color: "error",
      });
      await refresh();
      return false;
    }
    shoppingList.value = result.data;
    return true;
  } catch {
    toast.add({ title: "Couldn’t update the shopping list", color: "error" });
    return false;
  } finally {
    saving.value = false;
  }
}

async function onAddItem(payload: Pick<ShoppingItem, "name" | "quantity">, onSuccess: () => void) {
  const updated = await updateItems([...items.value, { ...payload, checked: false }]);
  if (updated) onSuccess();
}

function clearPurchased() {
  updateItems(items.value.filter((item) => !item.checked));
}

async function toggleItem(index: number) {
  const updatedItems = items.value.map((item, i) =>
    i === index ? { ...item, checked: !item.checked } : item,
  );
  await updateItems(updatedItems);
}

async function removeItem(index: number) {
  const updatedItems = items.value.filter((_, i) => i !== index);
  await updateItems(updatedItems);
}

async function deleteList() {
  try {
    const res = await $fetch<ApiResponse<string>>("/api/shopping-lists", {
      method: "DELETE",
    });
    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: "Shopping list deleted",
        color: "success",
        icon: "i-lucide-check-circle",
      });
      await refresh();
    } else {
      toast.add({
        title: "Delete failed",
        description: res.status.message,
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }
  } catch {
    toast.add({ title: "Something went wrong", color: "error", icon: "i-lucide-alert-circle" });
  } finally {
    confirmModal.value = false;
  }
}
</script>

<template>
  <div>
    <ShoppingListHero
      :stats="{ total: items.length, checked: checkedCount, recipes: recipeCount }"
      :pending="pending"
      :has-list="!!shoppingList"
      :saving="saving"
      @clear-purchased="clearPurchased"
      @delete-list="confirmModal = true"
    />

    <UContainer class="space-y-6 py-7 sm:py-9">
      <div v-if="pending" class="space-y-6">
        <USkeleton class="h-44 rounded-lg" />
        <div class="grid gap-6 lg:grid-cols-2">
          <USkeleton class="h-64 rounded-lg" />
          <USkeleton class="h-64 rounded-lg" />
        </div>
      </div>

      <template v-else>
        <ShoppingAddPanel :saving="saving" @add="onAddItem" />

        <template v-if="items.length">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              class="inline-flex h-11 items-center gap-1 self-start rounded-md border border-default bg-elevated light:bg-cream-50 p-1"
            >
              <button
                v-for="filter in viewFilters"
                :key="filter.value"
                type="button"
                class="inline-flex h-9 items-center gap-2 rounded-sm px-3.5 text-sm motion-safe:transition-colors cursor-pointer"
                :class="
                  viewFilter === filter.value
                    ? 'bg-inverted text-inverted font-semibold'
                    : 'font-medium text-muted hover:bg-muted/60 hover:text-default'
                "
                @click="viewFilter = filter.value"
              >
                <span>{{ filter.label }}</span>
                <span class="text-xs tabular-nums opacity-75">{{ filter.count }}</span>
              </button>
            </div>
            <UInput
              v-model="search"
              size="lg"
              icon="i-lucide-search"
              placeholder="Filter items or recipes..."
              class="w-full sm:w-80"
              :ui="{ base: 'h-11' }"
            >
              <template v-if="search" #trailing>
                <UButton
                  icon="i-lucide-x"
                  color="neutral"
                  variant="link"
                  size="xs"
                  aria-label="Clear search"
                  @click="search = ''"
                />
              </template>
            </UInput>
          </div>

          <div class="grid gap-6" :class="viewFilter === 'all' ? 'lg:grid-cols-2 items-start' : ''">
            <ShoppingListSection
              v-if="viewFilter !== 'purchased'"
              title="To buy"
              tone="active"
              :rows="toBuyRows"
              :saving="saving"
              :empty-text="search ? 'No matching items to buy.' : 'Everything is purchased.'"
              @toggle="toggleItem"
              @remove="removeItem"
            />
            <ShoppingListSection
              v-if="viewFilter !== 'active'"
              title="Purchased"
              tone="purchased"
              :rows="purchasedRows"
              :saving="saving"
              :empty-text="search ? 'No matching purchased items.' : 'Nothing purchased yet.'"
              @toggle="toggleItem"
              @remove="removeItem"
            />
          </div>
        </template>

        <div
          v-else
          class="rounded-lg border border-dashed border-default bg-elevated light:bg-cream-50 p-6"
        >
          <UEmpty
            icon="i-lucide-shopping-basket"
            title="Your shopping list is empty"
            description="Add an item above or make a list from a meal plan."
            :actions="[
              {
                label: 'View meal plans',
                to: '/meal-plans',
                color: 'neutral',
                variant: 'outline',
              },
            ]"
          />
        </div>
      </template>

      <UModal
        v-model:open="confirmModal"
        title="Delete shopping list?"
        description="This removes every item from your shopping list."
      >
        <template #footer>
          <div class="flex w-full justify-end gap-3">
            <UButton label="Cancel" color="neutral" variant="ghost" @click="confirmModal = false" />
            <UButton label="Delete list" color="error" @click="deleteList" />
          </div>
        </template>
      </UModal>
    </UContainer>
  </div>
</template>
