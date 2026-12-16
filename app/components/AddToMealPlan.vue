<script setup lang="ts">
import { mealPlanDays, mealPlanTypes } from "#shared/utils/meal-plan";

const props = defineProps<{ recipe: RecipeResponse; initialQuantity?: number }>();
const route = useRoute();
const router = useRouter();
const { user } = useUserSession();
const toast = useToast();

const open = ref(false);
const loading = ref(false);
const error = ref("");
const plans = ref<MealPlanResponse[]>([]);
const creating = ref(false);
const planId = ref<string>();
const title = ref("");
const day = ref<(typeof mealPlanDays)[number]>("Monday");
const mealType = ref<(typeof mealPlanTypes)[number]>("dinner");
const quantity = ref<number>(1);

const mealOptions = mealPlanTypes.map((value) => ({
  value,
  label: value[0]?.toUpperCase() + value.slice(1),
}));
const modeOptions = [
  { label: "Existing plan", value: false },
  { label: "New plan", value: true },
];

async function openDialog() {
  if (!user.value) {
    const redirect = router.resolve({
      path: route.path,
      query: { ...route.query, plan: "1" },
    }).fullPath;
    await navigateTo({ path: "/auth/login", query: { redirect } });
    return;
  }
  loading.value = true;
  error.value = "";
  open.value = true;
  quantity.value = props.initialQuantity ?? 1;

  try {
    const result = await $fetch("/api/meal-plans", { query: { limit: 100 } });
    if (!isSuccessResponse(result)) throw new Error(result.status.message);
    plans.value = result.data;
    creating.value = !plans.value.length;
    planId.value = plans.value[0]?.id;
  } catch {
    error.value = "Couldn’t load meal plans. Close this dialog and try again.";
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  if (user.value && route.query.plan === "1") {
    await router.replace({ query: { ...route.query, plan: undefined } });
    await openDialog();
  }
});

async function save() {
  if (loading.value) return;
  const meal = {
    recipeId: props.recipe.id,
    day: day.value,
    mealType: mealType.value,
    quantity: quantity.value,
  };
  loading.value = true;
  error.value = "";
  try {
    const result = creating.value
      ? await $fetch("/api/meal-plans", {
          method: "POST",
          body: { title: title.value.trim(), recipes: [meal] },
        })
      : await $fetch(`/api/meal-plans/${planId.value}/meals`, { method: "POST", body: meal });
    if (!isSuccessResponse<MealPlanResponse | string>(result)) {
      error.value = result.status.message;
      return;
    }
    const id = typeof result.data === "string" ? result.data : result.data.id;
    open.value = false;
    title.value = "";
    toast.add({
      title: "Recipe added to meal plan",
      color: "success",
      actions: [{ label: "View plan", to: `/meal-plans/${id}` }],
    });
  } catch {
    error.value = "Couldn’t add the recipe. Try again.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <UButton
    label="Add to meal plan"
    color="neutral"
    variant="outline"
    size="lg"
    class="min-h-11 flex-1 justify-center bg-transparent px-4 text-inherit ring-current/50 lg:flex-none lg:hover:bg-white/10 lg:active:bg-white/15"
    @click="openDialog"
  />
  <UModal
    v-model:open="open"
    title="Add to meal plan"
    :description="recipe.title"
    :dismissible="!loading"
  >
    <template #body>
      <form class="space-y-4" @submit.prevent="save">
        <UAlert
          v-if="error"
          :title="error"
          color="error"
          variant="soft"
          :close="!loading"
          @update:open="error = ''"
        />
        <UFormField v-if="creating" label="Plan title" required>
          <UInput v-model="title" required size="md" class="w-full" />
        </UFormField>
        <UFormField v-else label="Meal plan" required>
          <USelectMenu
            v-model="planId"
            :items="plans"
            label-key="title"
            value-key="id"
            size="md"
            class="w-full"
          />
        </UFormField>
        <div
          v-if="plans.length"
          class="grid grid-cols-2 h-10 items-center gap-1 rounded-md border border-default bg-elevated light:bg-cream-50 p-1"
        >
          <button
            v-for="option in modeOptions"
            :key="option.label"
            type="button"
            class="inline-flex h-8 items-center justify-center rounded-sm px-3 text-sm motion-safe:transition-colors cursor-pointer"
            :class="
              creating === option.value
                ? 'bg-inverted text-inverted font-semibold'
                : 'font-medium text-muted hover:text-default'
            "
            @click="creating = option.value"
          >
            {{ option.label }}
          </button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Day">
            <USelect v-model="day" :items="[...mealPlanDays]" size="md" class="w-full" />
          </UFormField>
          <UFormField label="Meal">
            <USelect v-model="mealType" :items="mealOptions" size="md" class="w-full" />
          </UFormField>
        </div>
        <UFormField
          label="Recipe quantity"
          description="1× keeps ingredient amounts as written; 2× doubles them."
        >
          <UInputNumber v-model="quantity" :min="1" :max="10" size="md" class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2 border-t border-dashed border-default pt-4">
          <UButton
            label="Cancel"
            color="neutral"
            variant="ghost"
            size="md"
            :disabled="loading"
            @click="open = false"
          />
          <UButton
            :label="creating ? 'Create plan and add' : 'Add to plan'"
            type="submit"
            size="md"
            :loading="loading"
            :disabled="(creating ? !title.trim() : !planId) || !quantity"
          />
        </div>
      </form>
    </template>
  </UModal>
</template>
