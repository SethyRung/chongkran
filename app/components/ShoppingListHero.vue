<script setup lang="ts">
const props = defineProps<{
  stats: { total: number; checked: number; recipes: number };
  hasList: boolean;
  saving?: boolean;
  pending?: boolean;
}>();

const emit = defineEmits<{
  clearPurchased: [];
  deleteList: [];
}>();

const remaining = computed(() => Math.max(0, props.stats.total - props.stats.checked));

const statItems = computed(() => [
  { label: "To buy", value: remaining.value, icon: "i-lucide-shopping-basket" },
  { label: "Purchased", value: props.stats.checked, icon: "i-lucide-check" },
  { label: "Recipes", value: props.stats.recipes, icon: "i-lucide-book-open" },
]);
</script>

<template>
  <section class="bg-ink-950 text-cream-200 border-b border-white/10">
    <UContainer class="space-y-6 py-7 sm:py-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="font-display font-normal uppercase leading-[1.02] text-5xl sm:text-6xl">
            Shopping <span class="text-turmeric-400">list</span>
          </h1>
          <p class="mt-2 text-sm text-cream-200/75">
            Real ingredients for this week’s cooking — check off as you go.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <UButton
            to="/meal-plans"
            label="Meal plans"
            icon="i-lucide-calendar-days"
            size="lg"
            color="neutral"
            variant="outline"
            class="bg-transparent text-cream-200 ring-white/30 hover:bg-white/10 active:bg-white/15"
          />
          <UButton
            v-if="hasList && !pending"
            label="Delete list"
            icon="i-lucide-trash"
            size="lg"
            color="neutral"
            variant="outline"
            class="bg-transparent text-cream-200 ring-white/30 hover:bg-error/15 hover:ring-error/60 hover:text-error active:bg-white/15"
            @click="emit('deleteList')"
          />
        </div>
      </div>

      <div class="grid gap-3 md:grid-cols-3">
        <template v-if="pending">
          <USkeleton v-for="n in 3" :key="n" class="h-28 rounded-md bg-white/10" />
        </template>
        <template v-else>
          <div
            class="rounded-md border border-white/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-3"
          >
            <h2 class="font-display text-lg uppercase tracking-wide text-cream-200">
              Basket status
            </h2>
            <p class="text-sm text-cream-200/75">
              {{
                stats.total ? `${stats.checked} of ${stats.total} purchased` : "No items added yet"
              }}
            </p>
            <UProgress
              :model-value="stats.checked"
              :max="Math.max(stats.total, 1)"
              color="primary"
            />
          </div>

          <div
            class="rounded-md border border-white/15 bg-white/[0.03] p-5 flex items-center justify-around gap-3"
          >
            <div
              v-for="stat in statItems"
              :key="stat.label"
              class="flex flex-col items-center gap-2 text-center"
            >
              <UIcon :name="stat.icon" class="size-4 text-turmeric-400" />
              <span class="font-display text-2xl leading-none text-cream-200 tabular-nums">{{
                stat.value
              }}</span>
              <span class="text-xs uppercase tracking-wider text-cream-200/70">{{
                stat.label
              }}</span>
            </div>
          </div>

          <div
            class="rounded-md border border-white/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-3"
          >
            <h2 class="font-display text-lg uppercase tracking-wide text-cream-200">
              List actions
            </h2>
            <UButton
              v-if="stats.checked > 0"
              label="Clear purchased"
              icon="i-lucide-check-check"
              size="md"
              color="primary"
              :disabled="saving"
              class="self-start text-ink-950 font-semibold"
              @click="emit('clearPurchased')"
            />
            <p v-else class="text-sm text-cream-200/75">
              Check off items as you shop to clear them in one click.
            </p>
          </div>
        </template>
      </div>
    </UContainer>
  </section>
</template>
