<script lang="ts">
import type { AdminActivityItem } from "#shared/types";

interface AdminRecentActivityProps {
  items?: AdminActivityItem[];
}
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<AdminRecentActivityProps>(), {
  items: undefined,
});

const iconMap: Record<string, string> = {
  user: "i-lucide:user-plus",
  recipe: "i-lucide:chef-hat",
  review: "i-lucide:star",
};
</script>

<template>
  <AdminSectionCard title="Recent activity" subtitle="Latest signups, recipes, and reviews">
    <div v-if="items?.length" class="divide-y divide-default">
      <div
        v-for="(item, index) in items"
        :key="`${item.type}-${index}`"
        class="flex items-center gap-3 px-5 py-3.5 motion-safe:transition-colors hover:bg-muted/40"
      >
        <UIcon
          :name="iconMap[item.type] ?? 'i-lucide:activity'"
          class="size-4 shrink-0 text-primary light:text-primary-800"
        />

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-default">{{ item.description }}</p>
        </div>

        <span class="shrink-0 text-xs text-muted tabular-nums">
          {{ formatDate(item.timestamp) }}
        </span>
      </div>
    </div>

    <div v-else class="p-5">
      <div
        class="flex flex-col items-center gap-1.5 rounded-md border border-dashed border-default p-6 text-center"
      >
        <UIcon name="i-lucide:activity" class="size-6 text-muted" />
        <p class="text-sm font-medium text-default">No recent activity</p>
        <p class="text-xs text-muted">New events will show up here.</p>
      </div>
    </div>
  </AdminSectionCard>
</template>
