<script setup lang="ts">
import { label } from "happy-dom/lib/PropertySymbol";

const props = defineProps<{ categoryId?: string }>();
const route = useRoute();
const router = useRouter();

const limit = 9;
const allFilterValue = "all";
const search = computed(() => (typeof route.query.search === "string" ? route.query.search : ""));
const page = computed(() => Math.max(1, Number.parseInt(String(route.query.page ?? "1"), 10) || 1));
const category = computed(() => {
  if (props.categoryId) return props.categoryId;
  return typeof route.query.category === "string" ? route.query.category : undefined;
});
const difficulty = computed(() =>
  typeof route.query.difficulty === "string" ? route.query.difficulty : undefined,
);
const maxTime = computed(() =>
  typeof route.query.maxTime === "string" ? route.query.maxTime : undefined,
);
const sort = computed(() => (typeof route.query.sort === "string" ? route.query.sort : "newest"));

const difficultyOptions = [
  { value: allFilterValue, label: "Any" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];
const timeOptions = [
  { value: allFilterValue, label: "Any" },
  { value: "15", label: "≤15 min" },
  { value: "30", label: "≤30 min" },
  { value: "60", label: "≤60 min" },
];
const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "popular", label: "Most viewed" },
  { value: "liked", label: "Most liked" },
  { value: "quickest", label: "Quickest first" },
];

const { data: categoriesResponse } = await useFetch("/api/categories", {
  query: { limit: 100 },
});
const categories = computed(() => [
  { value: allFilterValue, label: "All categories" },
  ...(categoriesResponse.value?.data ?? []).map((category) => ({
    label: category.name,
    value: category.id,
  })),
]);

const { data, status, refresh } = await useFetch("/api/recipes", {
  query: computed(() => ({
    status: "approved",
    search: search.value || undefined,
    category: category.value || undefined,
    difficulty: difficulty.value,
    maxTime: maxTime.value,
    sort: sort.value,
    limit,
    offset: (page.value - 1) * limit,
  })),
  lazy: true,
});
const recipes = computed(() => data.value?.data ?? []);
const total = computed(() => (isSuccessResponse(data.value) ? (data.value.meta?.total ?? 0) : 0));
function selectFilter(name: string, value?: string) {
  const queryValue = name !== "search" && value === allFilterValue ? undefined : value || undefined;
  return router.push({ query: { ...route.query, [name]: queryValue, page: undefined } });
}

function selectPage(value: number) {
  return router.push({ query: { ...route.query, page: value > 1 ? value : undefined } });
}
</script>

<template>
  <div>
    <section class="border-b border-neutral-800 bg-ink-950 text-cream-200">
      <UContainer class="space-y-5 py-7 sm:py-9">
        <slot name="title" />
        <RecipeSearch :initial="search" @search="selectFilter('search', $event)" />
      </UContainer>
    </section>

    <UContainer class="grid items-start gap-6 py-7 sm:py-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <section
        aria-label="Recipe filters"
        class="min-w-0 space-y-4 rounded-md border border-accented bg-default p-4 light:bg-cream-50"
      >
        <header class="flex items-center justify-between gap-3">
          <h2 class="flex items-center gap-2 font-display text-2xl uppercase text-highlighted">
            <UIcon name="i-lucide-sliders-horizontal" class="size-5" />
            Filters
          </h2>
          <UButton
            label="Reset"
            color="neutral"
            variant="link"
            class="underline underline-offset-4"
            @click="router.push({ query: {} })"
          />
        </header>
        <UFormField v-if="!categoryId" label="Category">
          <USelect
            :model-value="category || allFilterValue"
            :items="categories"
            class="h-11 w-full cursor-pointer bg-transparent text-sm font-medium ring-accented hover:bg-elevated"
            :ui="{ trailingIcon: 'text-muted' }"
            @update:model-value="selectFilter('category', $event)"
          />
        </UFormField>
        <fieldset
          v-for="group in [
            {
              name: 'difficulty',
              label: 'Difficulty',
              value: difficulty,
              options: difficultyOptions,
            },
            { name: 'maxTime', label: 'Cook time', value: maxTime, options: timeOptions },
          ]"
          :key="group.name"
          class="min-w-0"
        >
          <legend class="mb-1.5 text-sm font-medium text-default">{{ group.label }}</legend>
          <div class="grid grid-cols-4 divide-x divide-accented rounded-md border border-accented">
            <button
              v-for="option in group.options"
              :key="option.value"
              type="button"
              :aria-pressed="(group.value || allFilterValue) === option.value"
              class="min-h-11 cursor-pointer px-0.5 text-xs font-medium text-default first:rounded-l-[5px] last:rounded-r-[5px] hover:bg-elevated focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-pressed:bg-turmeric-400 aria-pressed:text-ink-950 aria-pressed:focus-visible:outline-ink-950"
              @click="selectFilter(group.name, option.value)"
            >
              {{ option.label }}
            </button>
          </div>
        </fieldset>
        <UFormField label="Sort by" :ui="{ container: 'mt-1.5' }">
          <USelect
            :model-value="sort"
            :items="sortOptions"
            class="h-11 w-full cursor-pointer bg-transparent text-sm font-medium ring-accented hover:bg-elevated"
            :ui="{ trailingIcon: 'text-muted' }"
            @update:model-value="selectFilter('sort', $event)"
          />
        </UFormField>
      </section>

      <div class="min-w-0">
        <p class="mb-4 text-sm font-semibold text-muted">
          {{
            status === "pending"
              ? "Finding recipes…"
              : `${total} ${total === 1 ? "recipe" : "recipes"}`
          }}
        </p>
        <div v-if="status === 'pending'" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <USkeleton v-for="index in 6" :key="index" class="aspect-4/3" />
        </div>
        <UAlert
          v-else-if="status === 'error'"
          title="Couldn’t load recipes"
          color="error"
          variant="soft"
          :actions="[{ label: 'Try again', onClick: () => refresh() }]"
        />
        <div v-else-if="recipes.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <RecipeCard v-for="recipe in recipes" :key="recipe.id" :recipe="recipe" />
        </div>
        <UEmpty
          v-else
          icon="i-lucide-search"
          title="No recipes found"
          description="Try another search or clear your filters."
        >
          <template #actions>
            <UButton
              label="Clear filters"
              color="neutral"
              variant="outline"
              @click="router.push({ query: {} })"
            />
          </template>
        </UEmpty>
        <UPagination
          v-if="total > limit"
          :page="page"
          :total="total"
          :items-per-page="limit"
          class="mt-7 justify-center"
          @update:page="selectPage"
        />
      </div>
    </UContainer>
  </div>
</template>
