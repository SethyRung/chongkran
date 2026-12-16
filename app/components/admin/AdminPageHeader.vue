<script setup lang="ts">
defineProps<{
  title: string;
  accent?: string;
  eyebrow: string;
  total?: number;
  totalLabel?: string;
  loading?: boolean;
}>();
</script>

<template>
  <div class="shrink-0">
    <div class="border-b border-white/10 bg-ink-950 px-4 py-4 text-cream-200 sm:px-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <UDashboardSidebarCollapse class="text-cream-200 hover:bg-white/10" />
          <h1 class="font-display leading-none font-normal text-2xl uppercase sm:text-3xl">
            {{ title }}
            <span v-if="accent" class="text-turmeric-400">{{ accent }}</span>
          </h1>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <slot name="actions" />
          <UColorModeButton class="text-cream-200 hover:bg-white/10" />
        </div>
      </div>

      <div
        class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-white/15 pt-2.5 text-xs font-semibold tracking-wider text-cream-200/70 uppercase"
      >
        <span>{{ eyebrow }}</span>
        <template v-if="total !== undefined">
          <USkeleton v-if="loading" class="h-4 w-20 bg-white/10" />
          <span v-else class="text-cream-200 tabular-nums">
            {{ total }} {{ totalLabel ?? (total === 1 ? "item" : "items") }}
          </span>
        </template>
      </div>
    </div>

    <div
      v-if="$slots.toolbar"
      class="flex flex-wrap items-center gap-2.5 border-b border-default bg-elevated px-4 py-3 light:bg-cream-50 sm:px-6"
    >
      <slot name="toolbar" />
    </div>
  </div>
</template>
