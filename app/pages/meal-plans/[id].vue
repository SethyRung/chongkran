<script lang="ts" setup>
import { mealPlanDays, mealPlanTypes } from "#shared/utils/meal-plan";

const route = useRoute();
const router = useRouter();
const toast = useToast();
const requestFetch = useRequestFetch();

const mealPlanId = computed(() => route.params.id as string);

const { pending, data, refresh } = await useAsyncData(`meal-plan-${mealPlanId.value}`, async () => {
  const mealPlanRes = await requestFetch(`/api/meal-plans/${mealPlanId.value}`);
  if (!isSuccessResponse(mealPlanRes)) return null;

  const uniqueIds = [...new Set(mealPlanRes.data.recipes.map((r) => r.recipeId))];

  const recipeResults = await Promise.allSettled(
    uniqueIds.map((id) => $fetch<ApiResponse<RecipeResponse>>(`/api/recipes/${id}`)),
  );

  const recipeMap = new Map<string, RecipeResponse>();
  for (const result of recipeResults) {
    if (result.status === "fulfilled" && isSuccessResponse(result.value)) {
      recipeMap.set(result.value.data.id, result.value.data);
    }
  }

  return {
    ...mealPlanRes.data,
    recipes: mealPlanRes.data.recipes.map((entry) => ({
      ...entry,
      recipe: recipeMap.get(entry.recipeId) ?? null,
    })),
  };
});

const schedule = computed(() =>
  mealPlanDays.map((day) => ({
    day,
    slots: mealPlanTypes.map((type) => ({
      type,
      entries:
        data.value?.recipes.filter((entry) => entry.day === day && entry.mealType === type) ?? [],
    })),
  })),
);
const otherMeals = computed(
  () =>
    data.value?.recipes.filter(
      (entry) =>
        !mealPlanDays.includes(entry.day as (typeof mealPlanDays)[number]) ||
        !mealPlanTypes.includes(entry.mealType as (typeof mealPlanTypes)[number]),
    ) ?? [],
);

const activeDaysCount = computed(
  () => schedule.value.filter((d) => d.slots.some((s) => s.entries.length > 0)).length,
);

const confirmModal = ref(false);

async function deletePlan() {
  if (!data.value) return;

  try {
    const res = await $fetch<ApiResponse<string>>(`/api/meal-plans/${data.value.id}`, {
      method: "DELETE",
    });

    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: "Meal plan deleted",
        color: "success",
        icon: "i-lucide-check-circle",
      });
      router.push("/meal-plans");
    } else {
      toast.add({
        title: "Delete failed",
        description: res.status.message,
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }
  } catch {
    toast.add({
      title: "Delete failed",
      description: "Something went wrong.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  } finally {
    confirmModal.value = false;
  }
}
</script>

<template>
  <div>
    <template v-if="pending">
      <section class="border-b border-white/10 bg-ink-950">
        <UContainer class="space-y-5 py-7 sm:py-10">
          <USkeleton class="h-4 w-32 bg-white/10" />
          <USkeleton class="h-12 w-72 bg-white/15" />
          <USkeleton class="h-5 w-48 bg-white/10" />
        </UContainer>
      </section>
      <UContainer class="py-7 sm:py-9">
        <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <USkeleton v-for="n in 7" :key="n" class="h-72 rounded-lg" />
        </div>
      </UContainer>
    </template>

    <template v-else-if="data">
      <section class="border-b border-white/10 bg-ink-950 text-cream-200">
        <UContainer class="space-y-5 py-7 sm:py-10">
          <div
            class="flex items-center gap-2 text-xs font-semibold tracking-wider text-cream-200/70 uppercase"
          >
            <NuxtLink
              to="/meal-plans"
              class="inline-flex items-center gap-1.5 hover:text-turmeric-400 hover:underline"
            >
              <UIcon name="i-lucide-arrow-left" class="size-3.5" />
              Meal plans
            </NuxtLink>
            <span>/</span>
            <span class="truncate text-cream-200">{{ data.title }}</span>
          </div>

          <div class="flex flex-wrap items-end justify-between gap-4">
            <h1
              class="font-display font-normal leading-[1.02] break-words text-5xl uppercase sm:text-6xl"
            >
              {{ data.title }}
            </h1>
            <div class="flex flex-wrap items-center gap-2.5">
              <MealPlanFormModal :meal-plan="data" @saved="refresh">
                <UButton
                  label="Edit plan"
                  icon="i-lucide-pencil"
                  size="md"
                  color="neutral"
                  variant="outline"
                  class="bg-transparent text-cream-200 ring-white/30 hover:bg-white/10 active:bg-white/15"
                />
              </MealPlanFormModal>
              <PlanShoppingPreview :plan-id="data.id" />
              <UButton
                icon="i-lucide-trash"
                aria-label="Delete meal plan"
                size="md"
                color="neutral"
                variant="outline"
                class="bg-transparent text-cream-200 ring-white/30 hover:bg-error/15 hover:ring-error/60 hover:text-error active:bg-white/15"
                @click="confirmModal = true"
              />
            </div>
          </div>

          <div
            class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-white/20 pt-4 text-xs font-semibold tracking-wider text-cream-200/75 uppercase"
          >
            <span>Weekly schedule</span>
            <span class="tabular-nums"
              >{{ data.recipes.length }} {{ data.recipes.length === 1 ? "meal" : "meals" }} ·
              {{ activeDaysCount }} {{ activeDaysCount === 1 ? "day" : "days" }}</span
            >
          </div>
        </UContainer>
      </section>

      <UContainer class="space-y-6 py-7 sm:py-9">
        <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <MealPlanDayColumn
            v-for="{ day, slots } in schedule"
            :key="day"
            :day="day"
            :slots="slots"
          />
        </div>

        <section
          v-if="otherMeals.length"
          class="space-y-3 rounded-lg border border-default bg-elevated p-5 light:bg-cream-50"
        >
          <h2 class="font-display font-normal leading-none text-2xl uppercase text-highlighted">
            Other meals
          </h2>
          <ul class="divide-y divide-default">
            <li
              v-for="(entry, index) in otherMeals"
              :key="index"
              class="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
            >
              <NuxtLink
                :to="`/recipes/${entry.recipeId}`"
                class="font-semibold text-default hover:underline"
              >
                {{ entry.recipe?.title ?? "Recipe unavailable" }}
              </NuxtLink>
              <div class="flex items-center gap-3 text-xs">
                <span class="font-semibold tracking-wider text-muted uppercase">
                  {{ entry.day }} · {{ entry.mealType }}
                </span>
                <span v-if="entry.recipe" class="tabular-nums text-muted"
                  >{{ entry.quantity ?? 1 }}×</span
                >
                <NuxtLink
                  v-if="entry.recipe"
                  :to="{
                    path: `/recipes/${entry.recipeId}`,
                    query: { cook: '1', quantity: entry.quantity ?? 1 },
                  }"
                  class="font-semibold text-primary light:text-primary-800 hover:underline"
                >
                  Cook
                </NuxtLink>
              </div>
            </li>
          </ul>
        </section>

        <div
          class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-default pt-5"
        >
          <MealPlanFormModal :meal-plan="data" add-meal-on-open @saved="refresh">
            <UButton
              label="Add a meal"
              icon="i-lucide-plus"
              color="neutral"
              variant="outline"
              size="md"
            />
          </MealPlanFormModal>
        </div>
      </UContainer>
    </template>

    <UContainer v-else class="py-10">
      <div class="rounded-lg border border-dashed border-default bg-elevated p-8 light:bg-cream-50">
        <UEmpty
          icon="i-lucide-calendar"
          title="Meal plan not found"
          description="This meal plan may have been removed."
          :actions="[{ label: 'Back to meal plans', to: '/meal-plans' }]"
        />
      </div>
    </UContainer>

    <UModal
      v-model:open="confirmModal"
      title="Delete meal plan?"
      :description="`Are you sure you want to delete “${data?.title ?? ''}”? This action cannot be undone.`"
    >
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="confirmModal = false" />
          <UButton label="Delete plan" color="error" @click="deletePlan" />
        </div>
      </template>
    </UModal>
  </div>
</template>
