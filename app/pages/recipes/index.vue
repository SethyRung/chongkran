<script setup lang="ts">
useSeoMeta({ title: "Recipes · Chongkran" });

const { user } = useUserSession();
const canCreate = computed(() => user.value?.role === "admin" || user.value?.role === "author");
</script>

<template>
  <RecipeResults>
    <template #title>
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="font-display font-normal leading-[1.06] uppercase text-5xl sm:text-7xl">
          Recipes
        </h1>
        <CreateRecipeModal v-if="canCreate">
          <UButton label="Create recipe" icon="i-lucide-plus" />
        </CreateRecipeModal>
      </div>
    </template>
  </RecipeResults>
</template>
