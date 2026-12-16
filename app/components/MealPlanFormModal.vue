<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";
import { mealPlanDays, mealPlanTypes } from "#shared/utils/meal-plan";

interface MealPlanFormModalProps {
  mealPlan?: MealPlanResponse;
  addMealOnOpen?: boolean;
}

const props = defineProps<MealPlanFormModalProps>();
const emit = defineEmits<{
  saved: [];
}>();

const open = ref(false);
const toast = useToast();

const isEditing = computed(() => !!props.mealPlan?.id);

const schema = z.object({
  title: z.string("Title is required").trim().min(1, "Title is required"),
});

type Schema = z.output<typeof schema>;

const entrySchema = z.object({
  recipeId: z.string("Recipe is required").trim().min(1, "Recipe is required"),
  day: z.string("Day is required").trim().min(1, "Day is required"),
  mealType: z.string("Meal type is required").trim().min(1, "Meal type is required"),
  quantity: z.number().int().min(1).max(10).optional(),
});

const days: { label: string; value: string }[] = mealPlanDays.map((d) => ({
  label: d,
  value: d,
}));
const mealTypes: { label: string; value: string }[] = mealPlanTypes.map((t) => ({
  label: `${t[0]!.toUpperCase()}${t.slice(1)}`,
  value: t,
}));

const state = reactive<
  Partial<Schema> & {
    recipes: Partial<z.output<typeof entrySchema>>[];
  }
>({
  title: undefined,
  recipes: [{}],
});

const { data: recipesData, execute: fetchRecipes } = await useFetch<ApiResponse<RecipeResponse[]>>(
  "/api/recipes",
  {
    lazy: true,
    immediate: false,
    query: { offset: 0, limit: 100, status: "approved" },
  },
);

const recipeOptions = computed(() => {
  const recipes = recipesData.value?.data ?? [];
  return recipes
    .filter((r) => r.status === "approved")
    .map((r) => ({ label: r.title, value: r.id }));
});

watch(open, (val) => {
  if (val) {
    fetchRecipes();
    if (props.mealPlan) {
      state.title = props.mealPlan.title;
      state.recipes.splice(
        0,
        state.recipes.length,
        ...props.mealPlan.recipes.map((r) => ({ ...r })),
      );
      if (props.addMealOnOpen) addEntry();
    } else {
      resetForm();
    }
  }
});

function addEntry() {
  state.recipes.push({});
}

function removeEntry(index: number) {
  state.recipes.splice(index, 1);
}

const loading = ref(false);

async function onSubmit(_event: FormSubmitEvent<Schema>) {
  const validEntries = state.recipes.filter(
    (entry) => entry.recipeId && entry.day && entry.mealType,
  );
  const slots = new Set(validEntries.map((entry) => `${entry.day}:${entry.mealType}`));
  if (slots.size !== validEntries.length) {
    toast.add({ title: "Choose a different time for each meal", color: "error" });
    return;
  }

  if (validEntries.length === 0) {
    toast.add({
      title: "Add at least one recipe",
      description: "Your meal plan needs at least one recipe entry.",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
    return;
  }

  try {
    loading.value = true;

    const body = {
      title: state.title!,
      recipes: validEntries.map((e) => ({
        recipeId: e.recipeId!,
        day: e.day!,
        mealType: e.mealType!,
        quantity: e.quantity,
      })),
    };

    let res: ApiResponse<unknown>;

    if (isEditing.value) {
      res = await $fetch<ApiResponse<unknown>>(`/api/meal-plans/${props.mealPlan!.id}`, {
        method: "PATCH",
        body,
      });
    } else {
      res = await $fetch<ApiResponse<unknown>>("/api/meal-plans", {
        method: "POST",
        body,
      });
    }

    if (isSuccessResponse(res)) {
      toast.add({
        title: isEditing.value ? "Meal plan updated" : "Meal plan created",
        color: "success",
        icon: "i-lucide-check-circle",
      });
      open.value = false;
      emit("saved");
    } else {
      toast.add({
        title: isEditing.value ? "Update failed" : "Creation failed",
        description: res.status.message,
        color: "error",
        icon: "i-lucide-alert-circle",
      });
    }
  } catch {
    toast.add({
      title: "Something went wrong",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  state.title = undefined;
  state.recipes.splice(0, state.recipes.length, {});
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="isEditing ? 'Edit meal plan' : 'Create meal plan'"
    :description="isEditing ? 'Update your meal plan details' : 'Plan your meals for the week'"
    scrollable
    :ui="{ content: 'sm:max-w-3xl' }"
  >
    <slot />

    <template #body="{ close }">
      <UForm :schema="schema" :state="state" class="space-y-6" @submit="onSubmit">
        <UFormField name="title" label="Plan title" required>
          <UInput
            v-model="state.title"
            size="lg"
            :ui="{ base: 'h-11' }"
            placeholder="e.g., This Week's Meal Plan"
            class="w-full"
          />
        </UFormField>

        <div class="border-t border-dashed border-default pt-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-display font-normal uppercase leading-none text-xl text-highlighted">
              Scheduled meals
            </h3>

            <UButton
              label="Add a meal"
              icon="i-lucide-plus"
              color="neutral"
              variant="outline"
              size="sm"
              @click="addEntry"
            />
          </div>

          <div class="space-y-3">
            <UForm
              v-for="(entry, index) in state.recipes"
              :key="index"
              :name="`recipes.${index}`"
              :schema="entrySchema"
              nested
            >
              <div
                class="grid grid-cols-2 items-start gap-2.5 rounded-md border border-default bg-elevated light:bg-cream-50 p-3.5 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_6.5rem_auto]"
              >
                <UFormField name="recipeId" label="Recipe" class="col-span-2 min-w-0 sm:col-span-1">
                  <USelectMenu
                    v-model="entry.recipeId"
                    :items="recipeOptions"
                    placeholder="Select recipe"
                    value-key="value"
                    size="md"
                    class="w-full"
                  />
                </UFormField>

                <UFormField name="day" label="Day">
                  <USelectMenu
                    v-model="entry.day"
                    :items="days"
                    placeholder="Day"
                    value-key="value"
                    size="md"
                    class="w-full"
                  />
                </UFormField>

                <UFormField name="mealType" label="Meal">
                  <USelectMenu
                    v-model="entry.mealType"
                    :items="mealTypes"
                    placeholder="Meal"
                    value-key="value"
                    size="md"
                    class="w-full"
                  />
                </UFormField>

                <UFormField name="quantity" label="Quantity (1×)">
                  <UInputNumber
                    :model-value="entry.quantity ?? 1"
                    :min="1"
                    :max="10"
                    :increment="false"
                    :decrement="false"
                    size="md"
                    @update:model-value="
                      entry.quantity = typeof $event === 'number' ? $event : undefined
                    "
                  />
                </UFormField>

                <UFormField
                  label="Remove"
                  :ui="{ label: 'hidden sm:block sm:invisible select-none' }"
                  class="col-span-2 flex justify-end sm:col-span-1"
                >
                  <UButton
                    icon="i-lucide-trash"
                    aria-label="Remove meal"
                    variant="ghost"
                    color="error"
                    size="sm"
                    class="h-8 w-8 justify-center"
                    @click="removeEntry(index)"
                  />
                </UFormField>
              </div>
            </UForm>
          </div>
        </div>

        <div
          class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-default pt-5"
        >
          <UButton label="Cancel" color="neutral" variant="ghost" size="md" @click="close" />

          <UButton
            type="submit"
            :label="isEditing ? 'Save changes' : 'Create plan'"
            icon="i-lucide-calendar-check"
            size="md"
            :loading="loading"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
