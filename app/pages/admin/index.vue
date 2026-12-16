<script setup lang="ts">
import type { ChartProps } from "@nuxt/ui";

definePageMeta({ layout: "admin", pageTransition: false });
useSeoMeta({ title: "Dashboard · Chongkran admin" });

const toast = useToast();
const { data: stats, pending, refresh } = await useFetch("/api/admin/stats");
const period = ref(14);
const periods = [
  { label: "Last 7 days", value: 7 },
  { label: "Last 14 days", value: 14 },
  { label: "Last 30 days", value: 30 },
];
const colors = ["var(--ui-chart-1)", "var(--ui-chart-2)", "var(--ui-chart-4)"];

const trends = computed(() => {
  if (!stats.value?.data) return [];
  const usersByDate = new Map(
    stats.value.data.userTrendSeries.map(({ date, count }) => [date.slice(0, 10), count]),
  );
  const recipesByDate = new Map(
    stats.value.data.recipeTrendSeries.map(({ date, count }) => [date.slice(0, 10), count]),
  );
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return Array.from({ length: period.value }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() - period.value + index + 1);
    const key = date.toISOString().slice(0, 10);
    return {
      day: formatMonthDay(key),
      Recipes: recipesByDate.get(key) ?? 0,
      Users: usersByDate.get(key) ?? 0,
    };
  });
});

const recipeTrend = computed<ChartProps>(() => ({
  type: "area",
  index: "day",
  data: trends.value,
  categories: ["Recipes"],
  colors,
  xAxis: period.value <= 14,
}));

const roleChart = computed<ChartProps>(() => ({
  type: "donut",
  data:
    stats.value?.data?.usersByRole.map(({ role, count }) => ({
      role: role[0]?.toUpperCase() + role.slice(1),
      count,
    })) ?? [],
  index: "role",
  categories: ["count"],
  colors,
}));

const trendChart = computed<ChartProps>(() => ({
  type: "bar",
  data: trends.value,
  index: "day",
  categories: ["Users", "Recipes"],
  colors,
  xAxis: period.value <= 14,
}));

const mostViewed = computed(() => stats.value?.data?.popularRecipes[0]?.views ?? 0);

async function updateRecipeStatus(id: string, status: "approved" | "rejected") {
  try {
    const res = await $fetch(`/api/recipes/update-status?id=${id}&status=${status}`, {
      method: "PUT",
    });

    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: `Recipe ${status}`,
        description: `The recipe has been ${status}.`,
        color: status === "approved" ? "success" : "warning",
        icon: status === "approved" ? "i-lucide-check-circle" : "i-lucide-x-circle",
      });
      await refresh();
    } else {
      toast.add({
        title: "Action failed",
        description: res.status.message || "Please try again.",
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }
  } catch {
    toast.add({
      title: "Action failed",
      description: "Something went wrong.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  }
}

async function handleAuthorRequest(id: string, action: "approve" | "reject") {
  try {
    const res = await $fetch(`/api/users/authors/requests/${id}/${action}`, {
      method: "PATCH",
    });

    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: `Request ${action}d`,
        description: `The author request has been ${action}d.`,
        color: action === "approve" ? "success" : "warning",
        icon: action === "approve" ? "i-lucide-check-circle" : "i-lucide:x-circle",
      });
      await refresh();
    } else {
      toast.add({
        title: "Action failed",
        description: res.status.message || "Please try again.",
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }
  } catch {
    toast.add({
      title: "Action failed",
      description: "Something went wrong.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <AdminPageHeader title="Admin" accent="dashboard" eyebrow="Overview">
        <template #actions>
          <USelect v-model="period" :items="periods" size="sm" aria-label="Time period" />
        </template>
      </AdminPageHeader>
    </template>

    <template #body>
      <div class="space-y-6">
        <AdminStats :stats="stats?.data ?? undefined" :loading="pending" />

        <div class="grid gap-4 xl:grid-cols-2">
          <AdminChartCard title="Recipes over time" :loading="pending" :chart="recipeTrend" />
          <AdminChartCard title="Users by role" :loading="pending" :chart="roleChart" />
          <AdminChartCard title="New users and recipes" :loading="pending" :chart="trendChart" />
          <AdminChartCard title="Popular recipes" subtitle="By views" :loading="pending">
            <ol v-if="stats?.data?.popularRecipes.length" class="space-y-3">
              <li v-for="recipe in stats.data.popularRecipes" :key="recipe.id" class="space-y-1">
                <div class="flex items-center justify-between gap-3 text-sm">
                  <NuxtLink
                    :to="`/recipes/${recipe.id}`"
                    class="truncate font-semibold hover:underline"
                    >{{ recipe.title }}</NuxtLink
                  >
                  <span class="shrink-0 text-muted"
                    >{{ recipe.views }} views · {{ recipe.likes }} likes</span
                  >
                </div>
                <UProgress :model-value="recipe.views" :max="mostViewed || 1" />
              </li>
            </ol>
            <UEmpty
              v-else
              title="No recipes yet"
              icon="i-lucide-chef-hat"
              class="min-h-50"
              :actions="[
                {
                  label: 'Manage recipes',
                  to: '/admin/recipes',
                  color: 'neutral',
                  variant: 'outline',
                },
              ]"
            />
          </AdminChartCard>
        </div>

        <div class="grid gap-4 xl:grid-cols-3">
          <AdminPendingRecipes
            :recipes="stats?.data?.recentPendingRecipes"
            @update-status="updateRecipeStatus"
          />

          <AdminPendingAuthorRequests
            :requests="stats?.data?.recentPendingAuthorRequests"
            @handle-request="handleAuthorRequest"
          />
          <AdminRecentActivity :items="stats?.data?.recentActivity" />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
