<script setup lang="ts">
import { mealPlanDays } from "#shared/utils/meal-plan";

const props = defineProps<{ mealPlan: MealPlanResponse; index?: number }>();

const days = mealPlanDays.map((full) => ({ full, short: full.slice(0, 3) }));

const scheduledDays = computed(() => new Set(props.mealPlan.recipes.map((r) => r.day)));
</script>

<template>
  <article
    class="flex flex-col overflow-hidden rounded-lg border border-default bg-elevated light:bg-cream-50"
  >
    <div
      class="flex items-center justify-between gap-3 border-b border-white/10 bg-ink-950 px-5 py-3.5 text-cream-200"
    >
      <h2 class="font-display font-normal uppercase leading-[1.06] break-words text-2xl">
        {{ mealPlan.title }}
      </h2>
      <span
        class="inline-flex min-h-7 shrink-0 items-center rounded-sm bg-turmeric-400 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink-950"
      >
        {{ mealPlan.recipes.length }} {{ mealPlan.recipes.length === 1 ? "meal" : "meals" }}
      </span>
    </div>
    <div class="flex-1 space-y-4 p-5">
      <div class="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted">
        <span v-if="index !== undefined" class="shrink-0 tabular-nums">
          Plan {{ String(index).padStart(2, "0") }}
        </span>
        <span class="flex-1 border-t border-dashed border-default" />
        <span class="shrink-0">Updated {{ formatDate(mealPlan.updatedAt) }}</span>
      </div>
      <div class="grid grid-cols-7 gap-1.5">
        <span
          v-for="day in days"
          :key="day.full"
          class="inline-flex min-h-7 items-center justify-center rounded-sm text-xs uppercase tracking-wide"
          :class="
            scheduledDays.has(day.full)
              ? 'bg-inverted font-semibold text-inverted'
              : 'border border-default text-muted'
          "
        >
          {{ day.short }}
        </span>
      </div>
    </div>
    <div
      class="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-default px-5 py-3.5"
    >
      <UButton
        :to="`/meal-plans/${mealPlan.id}`"
        label="Open plan"
        trailing-icon="i-lucide-arrow-right"
        color="neutral"
        variant="outline"
        size="md"
      />
      <div class="flex items-center gap-1"><slot /></div>
    </div>
  </article>
</template>
