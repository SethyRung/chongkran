<script setup lang="ts">
import type { ShoppingItem } from "#shared/types";

defineProps<{
  title: string;
  tone: "active" | "purchased";
  rows: { item: ShoppingItem; index: number }[];
  saving?: boolean;
  emptyText: string;
}>();

const emit = defineEmits<{
  toggle: [index: number];
  remove: [index: number];
}>();

const sourceLinkClass =
  "inline-flex items-center gap-1 rounded-sm border border-default bg-muted/60 px-2 py-0.5 text-xs text-muted hover:text-highlighted hover:underline";
</script>

<template>
  <section
    class="rounded-lg border border-default bg-elevated light:bg-cream-50 overflow-hidden flex flex-col"
  >
    <header
      class="border-b px-4 py-3 sm:px-5 flex items-center justify-between gap-3"
      :class="
        tone === 'active'
          ? 'bg-turmeric-400 text-ink-950 border-ink-950/15'
          : 'bg-ink-950 text-cream-200 border-white/10'
      "
    >
      <h2 class="font-display font-normal uppercase leading-none text-2xl">
        {{ title }}
      </h2>
      <span
        :class="[
          'inline-flex h-7 min-w-7 items-center justify-center rounded-sm px-2 text-xs font-semibold tabular-nums',
          tone === 'active' ? 'bg-ink-950 text-cream-200' : 'bg-leaf-400/20 text-leaf-200',
        ]"
      >
        {{ rows.length }}
      </span>
    </header>

    <ul v-if="rows.length" class="divide-y divide-default">
      <li
        v-for="{ item, index } in rows"
        :key="`${index}-${item.name}`"
        class="flex items-start justify-between gap-4 px-4 py-3.5 sm:px-5 motion-safe:transition-colors hover:bg-muted/40"
      >
        <div class="min-w-0 flex-1">
          <UCheckbox
            size="lg"
            :model-value="item.checked"
            :label="item.name"
            :disabled="saving"
            :ui="{
              label: item.checked
                ? 'line-through text-muted text-base'
                : 'font-medium text-default text-base',
            }"
            @update:model-value="emit('toggle', index)"
          />
          <div v-if="item.source" class="mt-1.5 flex flex-wrap gap-1.5 pl-7">
            <NuxtLink
              v-for="source in item.source.recipes"
              :key="source.id"
              :to="`/recipes/${source.id}`"
              :class="sourceLinkClass"
            >
              {{ source.title }}
            </NuxtLink>
            <NuxtLink :to="`/meal-plans/${item.source.planId}`" :class="sourceLinkClass">
              Meal plan
            </NuxtLink>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <span
            class="inline-flex min-h-8 max-w-40 items-center break-words rounded-sm border border-default bg-muted px-2.5 py-1 text-xs font-semibold leading-snug text-default"
          >
            {{ item.quantity }}
          </span>
          <UButton
            :aria-label="`Remove ${item.name}`"
            icon="i-lucide-trash"
            variant="ghost"
            color="error"
            size="sm"
            class="h-8 w-8 justify-center"
            :disabled="saving"
            @click="emit('remove', index)"
          />
        </div>
      </li>
    </ul>
    <div
      v-else
      class="flex flex-1 items-center justify-center px-4 py-10 text-center text-sm text-muted"
    >
      {{ emptyText }}
    </div>
  </section>
</template>
