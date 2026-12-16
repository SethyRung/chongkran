<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    actionTo?: string;
    actionLabel?: string;
    padded?: boolean;
  }>(),
  {
    subtitle: undefined,
    actionTo: undefined,
    actionLabel: undefined,
    padded: false,
  },
);
</script>

<template>
  <div
    class="min-w-0 flex flex-col overflow-hidden rounded-lg border border-default bg-elevated light:bg-cream-50"
  >
    <div
      class="flex items-center justify-between gap-3 border-b border-white/10 bg-ink-950 px-5 py-3.5 text-cream-200"
    >
      <div>
        <h2 class="font-display font-normal leading-none text-xl uppercase">{{ title }}</h2>
        <p v-if="subtitle" class="mt-1 text-xs text-cream-200/70">{{ subtitle }}</p>
      </div>
      <UButton
        v-if="actionTo && actionLabel"
        :to="actionTo"
        :label="actionLabel"
        trailing-icon="i-lucide:arrow-right"
        size="xs"
        color="neutral"
        variant="outline"
        class="shrink-0 bg-transparent text-cream-200 ring-white/30 hover:bg-white/10"
      />
    </div>
    <div :class="padded ? 'flex-1 p-5' : 'flex-1'">
      <slot />
    </div>
  </div>
</template>
