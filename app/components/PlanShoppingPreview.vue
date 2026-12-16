<script setup lang="ts">
const props = defineProps<{ planId: string }>();
const open = ref(false);
const loading = ref(false);

type ApplyMode = "missing" | "sync" | "again";
const savingMode = ref<ApplyMode | null>(null);
const saving = computed(() => savingMode.value !== null);
const finished = ref(false);
const error = ref("");
const ingredients = ref<ShoppingItem[]>([]);

async function preview() {
  ingredients.value = [];
  error.value = "";
  finished.value = false;
  loading.value = true;
  try {
    const response = await $fetch(`/api/meal-plans/${props.planId}/shopping-list`);
    if (!isSuccessResponse(response)) throw new Error(response.status.message);
    ingredients.value = response.data;
  } catch {
    error.value = "Couldn’t load ingredients. Close this preview and try again.";
  } finally {
    loading.value = false;
  }
}

async function apply(mode: ApplyMode) {
  if (saving.value) return;
  error.value = "";
  savingMode.value = mode;
  try {
    const response = await $fetch(`/api/meal-plans/${props.planId}/shopping-list`, {
      method: "POST",
      body: { mode },
    });
    if (!isSuccessResponse(response)) throw new Error(response.status.message);
    finished.value = true;
  } catch {
    error.value = "Couldn’t update the shopping list. Try again.";
  } finally {
    savingMode.value = null;
  }
}

watch(open, (value) => {
  if (value) void preview();
});
</script>

<template>
  <UModal v-model:open="open" title="Make shopping list" :dismissible="!saving">
    <UButton label="Make shopping list" icon="i-lucide-shopping-basket" />
    <template #body>
      <div class="space-y-4">
        <UAlert v-if="error" :title="error" color="error" variant="soft" />
        <UAlert v-else-if="finished" title="Shopping list updated" color="success" variant="soft" />
        <div v-else-if="loading" class="space-y-4">
          <USkeleton class="h-16 rounded-md" />
          <div class="space-y-2 rounded-md border border-dashed border-default p-1.5">
            <USkeleton v-for="row in 4" :key="row" class="h-10 rounded-sm" />
          </div>
        </div>
        <div v-else-if="ingredients.length" class="space-y-4">
          <div
            class="flex flex-wrap items-center justify-between gap-2 rounded-md bg-ink-950 px-4 py-3.5 text-cream-200"
          >
            <p class="font-display text-lg uppercase leading-none">
              <span
                class="inline-flex h-6 items-center rounded-sm bg-turmeric-400 px-2 text-sm font-semibold text-ink-950 tabular-nums mr-2"
                >{{ ingredients.length }}</span
              >
              Ingredients from plan
            </p>
            <p class="text-xs text-cream-200/75">
              Choose Add missing, Sync this plan, or Add again below.
            </p>
          </div>
          <div
            class="max-h-64 overflow-auto rounded-md border border-default bg-elevated light:bg-cream-50"
          >
            <ul class="divide-y divide-default">
              <li
                v-for="(item, index) in ingredients"
                :key="index"
                class="flex items-center justify-between gap-3 px-3.5 py-2.5"
              >
                <span class="text-sm font-medium text-default">{{ item.name }}</span>
                <span
                  class="inline-flex h-7 shrink-0 items-center rounded-sm border border-default bg-muted px-2.5 text-xs font-semibold text-default"
                  >{{ item.quantity }}</span
                >
              </li>
            </ul>
          </div>
        </div>
        <div
          v-else
          class="flex flex-col items-center gap-3 rounded-md border border-dashed border-default p-6 text-center"
        >
          <p class="text-sm text-muted">Add recipes to this meal plan to generate ingredients.</p>
          <UButton
            label="Close preview"
            color="neutral"
            variant="outline"
            size="sm"
            @click="open = false"
          />
        </div>
      </div>
    </template>
    <template #footer>
      <div v-if="finished" class="flex w-full flex-wrap justify-end gap-2">
        <UButton label="Keep planning" color="neutral" variant="outline" @click="open = false" />
        <UButton to="/shopping-lists" label="Open shopping list" />
      </div>
      <div v-else class="flex w-full flex-wrap justify-end gap-2">
        <UButton
          label="Add again"
          color="neutral"
          variant="ghost"
          :disabled="!ingredients.length || saving"
          :loading="savingMode === 'again'"
          @click="apply('again')"
        />
        <UButton
          label="Sync this plan"
          color="neutral"
          variant="outline"
          :disabled="loading || saving || (!!error && !ingredients.length)"
          :loading="savingMode === 'sync'"
          @click="apply('sync')"
        />
        <UButton
          label="Add missing"
          :disabled="!ingredients.length || saving"
          :loading="savingMode === 'missing'"
          @click="apply('missing')"
        />
      </div>
    </template>
  </UModal>
</template>
