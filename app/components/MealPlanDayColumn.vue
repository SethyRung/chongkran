<script setup lang="ts">
import type { RecipeEntry, RecipeResponse } from "#shared/types";
import type { mealPlanDays, mealPlanTypes } from "#shared/utils/meal-plan";

const props = defineProps<{
  day: (typeof mealPlanDays)[number];
  slots: {
    type: (typeof mealPlanTypes)[number];
    entries: (RecipeEntry & { recipe: RecipeResponse | null })[];
  }[];
}>();

const mealCount = computed(() => props.slots.reduce((sum, slot) => sum + slot.entries.length, 0));
</script>

<template>
  <section
    class="min-w-0 flex flex-col overflow-hidden rounded-lg border border-default bg-elevated light:bg-cream-50"
  >
    <div
      class="flex items-center justify-between gap-2 border-b border-white/10 bg-ink-950 px-3.5 py-2.5 text-cream-200"
    >
      <h2
        class="font-display font-normal uppercase leading-none text-xl"
        :class="mealCount > 0 ? 'text-turmeric-400' : 'text-cream-200/75'"
      >
        {{ day }}
      </h2>
      <span
        class="inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm px-1.5 text-xs font-semibold tabular-nums"
        :class="mealCount > 0 ? 'bg-turmeric-400 text-ink-950' : 'bg-white/10 text-cream-200/75'"
      >
        {{ mealCount }}
      </span>
    </div>
    <div class="divide-y divide-default flex-1">
      <div v-for="slot in slots" :key="slot.type" class="min-h-16 space-y-2 p-2.5">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">
          {{ slot.type }}
        </p>
        <template v-if="slot.entries.length">
          <div
            v-for="(entry, index) in slot.entries"
            :key="index"
            class="overflow-hidden rounded-sm border border-default bg-default light:bg-cream-100"
          >
            <img
              v-if="entry.recipe?.image"
              :src="entry.recipe.image"
              alt=""
              loading="lazy"
              class="aspect-video w-full object-cover"
            />
            <div class="space-y-1.5 p-2.5">
              <NuxtLink
                :to="`/recipes/${entry.recipeId}`"
                class="block break-words text-sm font-semibold leading-snug text-default hover:underline"
              >
                {{ entry.recipe?.title ?? "Recipe unavailable" }}
              </NuxtLink>
              <div v-if="entry.recipe" class="flex items-center justify-between gap-2 text-xs">
                <span class="tabular-nums text-muted">{{ entry.quantity ?? 1 }}×</span>
                <NuxtLink
                  :to="{
                    path: `/recipes/${entry.recipeId}`,
                    query: { cook: '1', quantity: entry.quantity ?? 1 },
                  }"
                  class="font-semibold text-primary light:text-primary-800 hover:underline"
                >
                  Cook
                </NuxtLink>
              </div>
            </div>
          </div>
        </template>
        <span v-else class="block text-xs text-muted/60">—</span>
      </div>
    </div>
  </section>
</template>
