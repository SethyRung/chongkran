<script setup lang="ts">
import type { ChartProps } from "@nuxt/ui";

defineProps<{
  title: string;
  subtitle?: string;
  loading?: boolean;
  chart?: ChartProps;
}>();
</script>

<template>
  <AdminSectionCard :title="title" :subtitle="subtitle" padded>
    <USkeleton v-if="loading" class="h-48" />
    <slot v-else>
      <ClientOnly v-if="chart?.data?.length">
        <UChart v-bind="chart" :height="200" />
        <template #fallback><USkeleton class="h-50" /></template>
      </ClientOnly>
      <UEmpty
        v-else
        title="No data for this period"
        description="Try selecting a wider time range above."
        icon="i-lucide-chart-no-axes-column"
        class="min-h-50"
      />
    </slot>
  </AdminSectionCard>
</template>
