<script lang="ts">
import type { AdminRecentPendingRecipe } from "#shared/types";

interface AdminPendingRecipesProps {
  recipes?: AdminRecentPendingRecipe[];
}

interface AdminPendingRecipesEmits {
  (e: "update-status", id: string, status: "approved" | "rejected"): void;
}
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<AdminPendingRecipesProps>(), {
  recipes: undefined,
});

const emit = defineEmits<AdminPendingRecipesEmits>();
</script>

<template>
  <AdminSectionCard
    title="Pending recipes"
    subtitle="Recipes awaiting review"
    action-to="/admin/recipes"
    action-label="View all"
  >
    <div v-if="recipes?.length" class="divide-y divide-default">
      <div
        v-for="recipe in recipes"
        :key="recipe.id"
        class="flex items-center gap-3 px-5 py-3.5 motion-safe:transition-colors hover:bg-muted/40"
      >
        <UAvatar :src="recipe.image" :alt="recipe.title" size="sm" icon="i-lucide:image" />

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-default">{{ recipe.title }}</p>
          <p class="text-xs text-muted">
            {{ recipe.authorName }} &middot;
            {{ formatDate(recipe.createdAt) }}
          </p>
        </div>

        <div class="flex shrink-0 gap-1">
          <UButton
            label="Approve"
            size="xs"
            color="success"
            variant="subtle"
            @click="emit('update-status', recipe.id, 'approved')"
          />
          <UButton
            label="Reject"
            size="xs"
            color="error"
            variant="subtle"
            @click="emit('update-status', recipe.id, 'rejected')"
          />
        </div>
      </div>
    </div>

    <div v-else class="p-5">
      <div
        class="flex flex-col items-center gap-1.5 rounded-md border border-dashed border-default p-6 text-center"
      >
        <UIcon name="i-lucide:check-circle" class="size-6 text-success" />
        <p class="text-sm font-medium text-default">All caught up!</p>
        <p class="text-xs text-muted">No pending recipes to review.</p>
      </div>
    </div>
  </AdminSectionCard>
</template>
