<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const { user } = useUserSession();

const displayName = computed(() =>
  `${user.value?.firstName ?? ""} ${user.value?.lastName ?? ""}`.trim(),
);

const navItems = computed<NavigationMenuItem[][]>(() => [
  [
    {
      label: "Dashboard",
      icon: "i-lucide:layout-dashboard",
      to: "/admin",
      exact: true,
    },
    {
      label: "Recipes",
      icon: "i-lucide:chef-hat",
      to: "/admin/recipes",
    },
    {
      label: "Reviews",
      icon: "i-lucide:star",
      to: "/admin/reviews",
    },
    {
      label: "Users",
      icon: "i-lucide:users",
      to: "/admin/users",
    },
    {
      label: "Author requests",
      icon: "i-lucide:user-check",
      to: "/admin/author-requests",
    },
    {
      label: "Categories",
      icon: "i-lucide:tag",
      to: "/admin/categories",
    },
    {
      label: "Meal plans",
      icon: "i-lucide:calendar",
      to: "/admin/meal-plans",
    },
    {
      label: "Shopping lists",
      icon: "i-lucide:shopping-basket",
      to: "/admin/shopping-lists",
    },
  ],
  [
    {
      label: "Back to site",
      icon: "i-lucide:arrow-left",
      to: "/",
    },
  ],
]);
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      resizable
      class="border-r border-white/10 bg-ink-950 text-cream-200"
      :ui="{
        content: 'bg-ink-950 text-cream-200',
        header: 'border-b border-dashed border-white/15',
        footer: 'border-t border-dashed border-white/15',
      }"
    >
      <template #header="{ collapsed }">
        <NuxtLink to="/" aria-label="Chongkran home">
          <UIcon v-if="collapsed" name="i-lucide-cooking-pot" class="size-6 text-chili-700" />
          <BrandMark v-else />
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="navItems"
          orientation="vertical"
          :ui="{
            link: 'min-h-10 text-cream-200 hover:text-white hover:before:bg-white/10 data-[active]:font-semibold data-[active]:text-ink-950 data-[active]:before:bg-turmeric-400 data-[active]:hover:text-ink-950 data-[active]:hover:before:bg-turmeric-300',
            linkLeadingIcon:
              'text-cream-400 group-hover:text-white group-data-[active]:text-ink-950',
          }"
        />
      </template>

      <template #footer="{ collapsed }">
        <UAvatar
          :src="user?.image ?? undefined"
          :alt="displayName"
          size="sm"
          icon="i-lucide:user"
        />

        <div v-if="!collapsed" class="flex-1 min-w-0">
          <p class="truncate text-sm font-medium">
            {{ displayName }}
          </p>
          <p class="truncate text-xs text-cream-400">{{ user?.email }}</p>
        </div>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
