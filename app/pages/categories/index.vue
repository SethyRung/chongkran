<script setup lang="ts">
useSeoMeta({ title: "Categories · Chongkran" });

const page = ref(1);
const limit = 24;
const { data, status, refresh } = await useFetch("/api/categories", {
  query: computed(() => ({ limit, offset: (page.value - 1) * limit })),
});
const categories = computed(() => data.value?.data ?? []);
const total = computed(() => (isSuccessResponse(data.value) ? (data.value.meta?.total ?? 0) : 0));
</script>

<template>
  <div>
    <section class="bg-ink-950 text-cream-200">
      <UContainer class="py-8 sm:py-10">
        <h1 class="font-display font-normal leading-[1.06] uppercase text-5xl sm:text-7xl">
          Categories
        </h1>
      </UContainer>
    </section>
    <UContainer class="py-7 sm:py-9">
      <div v-if="status === 'pending'" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <USkeleton v-for="index in 8" :key="index" class="h-44" />
      </div>
      <UAlert
        v-else-if="status === 'error'"
        title="Couldn’t load categories"
        color="error"
        variant="soft"
        :actions="[{ label: 'Try again', onClick: () => refresh() }]"
      />
      <div v-else-if="categories.length" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <CategoryTile
          v-for="category in categories"
          :key="category.id"
          :name="category.name"
          :to="`/categories/${category.id}`"
          :count="category.recipeCount"
          :image="categoryArt(category.name)?.image"
          :tone="categoryArt(category.name)?.tone"
        />
      </div>
      <UEmpty v-else icon="i-lucide-layout-grid" title="No categories yet" />
      <UPagination
        v-if="total > limit"
        v-model:page="page"
        :total="total"
        :items-per-page="limit"
        class="mt-7 justify-center"
      />
    </UContainer>
  </div>
</template>
