<script setup lang="ts">
defineProps<{
  label: string;
  value: number;
  icon: string;
  loading?: boolean;
}>();
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-default bg-elevated light:bg-cream-50">
    <div
      class="flex items-center justify-between gap-2 border-b border-white/10 bg-ink-950 px-4 py-2.5 text-cream-200"
    >
      <dt class="text-xs font-semibold uppercase tracking-wider text-cream-200/80">
        {{ label }}
      </dt>
      <UIcon :name="icon" class="size-4 shrink-0 text-turmeric-400" />
    </div>
    <div class="px-4 py-4 sm:px-5">
      <dd class="font-display font-normal leading-none text-4xl tabular-nums text-highlighted">
        <USkeleton v-if="loading" class="h-9 w-16" />
        <span v-else>{{ value }}</span>
      </dd>
    </div>
  </div>
</template>
