<script setup lang="ts">
import type { AdminStatsResponse } from "#shared/types";

const props = defineProps<{ stats?: AdminStatsResponse; loading?: boolean }>();
const cards = computed(() => [
  { icon: "i-lucide-chef-hat", label: "Recipes", value: props.stats?.totalRecipes ?? 0 },
  { icon: "i-lucide-users", label: "Users", value: props.stats?.totalUsers ?? 0 },
  { icon: "i-lucide-star", label: "Reviews", value: props.stats?.totalReviews ?? 0 },
  {
    icon: "i-lucide-clock",
    label: "Pending recipes",
    value: props.stats?.totalPendingRecipes ?? 0,
  },
]);
</script>

<template>
  <dl class="grid grid-cols-2 gap-4 xl:grid-cols-4">
    <AdminStatCard v-for="stat in cards" :key="stat.label" v-bind="stat" :loading="loading" />
  </dl>
</template>
