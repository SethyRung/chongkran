<script setup lang="ts">
const route = useRoute();
const categoryId = computed(() => String(route.params.id));
const { data, status, refresh } = await useFetch(() => `/api/categories/${categoryId.value}`);
const category = computed(() => data.value?.data);
const art = computed(() => categoryArt(category.value?.name ?? ""));
useSeoMeta({ title: () => `${category.value?.name ?? "Category"} · Chongkran` });
</script>

<template>
  <RecipeResults v-if="category" :category-id="category.id">
    <template #title>
      <div
        class="relative isolate grid min-h-36 content-center overflow-hidden rounded-md sm:min-h-42"
        :class="art ? `${art.tone} p-5 sm:p-7` : ''"
      >
        <img
          v-if="art"
          :src="art.image"
          alt=""
          class="absolute inset-y-0 right-0 -z-20 h-full w-3/5 object-cover object-center"
        />
        <div
          v-if="art"
          class="absolute inset-0 -z-10"
          :class="
            art.tone.includes('text-ink-950')
              ? 'bg-linear-to-r from-turmeric-400 via-turmeric-400/80 to-transparent'
              : 'bg-linear-to-r from-ink-950/70 via-ink-950/35 to-transparent'
          "
        />
        <UBreadcrumb
          :items="[{ label: 'Categories', to: '/categories' }, { label: category.name }]"
          :ui="{ link: 'text-current hover:text-current', separatorIcon: 'text-current' }"
          class="mb-3"
        />
        <h1 class="font-display font-normal leading-[1.06] uppercase text-5xl sm:text-7xl">
          {{ category.name }}
        </h1>
        <p v-if="category.description" class="mt-2 max-w-md text-sm font-medium sm:text-base">
          {{ category.description }}
        </p>
      </div>
    </template>
  </RecipeResults>
  <UContainer v-else class="py-9">
    <USkeleton v-if="status === 'pending'" class="h-48" />
    <UAlert
      v-else-if="status === 'error'"
      title="Couldn’t load the category"
      color="error"
      variant="soft"
      :actions="[{ label: 'Try again', onClick: () => refresh() }]"
    />
    <UEmpty
      v-else
      icon="i-lucide-layout-grid"
      title="Category not found"
      :actions="[{ label: 'Browse categories', to: '/categories' }]"
    />
  </UContainer>
</template>
