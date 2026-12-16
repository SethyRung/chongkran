<script lang="ts" setup>
const toast = useToast();

const page = ref(1);
const limit = ref(8);

const offset = computed(() => (page.value - 1) * limit.value);

const { data, pending, refresh } = await useFetch("/api/meal-plans", {
  query: { offset, limit },
});

const total = computed(() =>
  isSuccessResponse(data.value) && data.value.meta ? data.value.meta.total : 0,
);
const mealPlans = computed(() =>
  isSuccessResponse(data.value) && data.value.meta ? data.value.data : [],
);

const confirmModal = ref(false);
const confirmTarget = ref<{ id: string; title: string } | null>(null);

function openDeleteConfirm(id: string, title: string) {
  confirmTarget.value = { id, title };
  confirmModal.value = true;
}

async function executeDelete() {
  if (!confirmTarget.value) return;

  try {
    const res = await $fetch<ApiResponse<string>>(`/api/meal-plans/${confirmTarget.value.id}`, {
      method: "DELETE",
    });

    if (res.status.code === ApiResponseCode.Success) {
      toast.add({
        title: "Meal plan deleted",
        color: "success",
        icon: "i-lucide-check-circle",
      });
      await refresh();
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
    confirmTarget.value = null;
  }
}
</script>

<template>
  <div>
    <section class="border-b border-white/10 bg-ink-950 text-cream-200">
      <UContainer class="space-y-5 py-7 sm:py-10">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 class="font-display font-normal uppercase leading-[1.02] text-5xl sm:text-6xl">
              Meal <span class="text-turmeric-400">plans</span>
            </h1>
            <p class="mt-2 max-w-xl text-sm text-cream-200/75">
              Organize your week, cook on schedule, and turn plans into shopping lists.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <UButton
              to="/shopping-lists"
              label="Shopping list"
              icon="i-lucide-shopping-basket"
              size="lg"
              color="neutral"
              variant="outline"
              class="bg-transparent text-cream-200 ring-white/30 hover:bg-white/10 active:bg-white/15"
            />
            <MealPlanFormModal @saved="refresh">
              <UButton
                label="Create plan"
                icon="i-lucide-plus"
                color="primary"
                size="lg"
                class="px-5 font-semibold text-ink-950"
              />
            </MealPlanFormModal>
          </div>
        </div>

        <div
          class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-white/20 pt-4 text-xs font-semibold uppercase tracking-wider text-cream-200/75"
        >
          <span>Weekly planner</span>
          <USkeleton v-if="pending" class="h-4 w-28 bg-white/10" />
          <span v-else class="tabular-nums">{{ total }} {{ total === 1 ? "plan" : "plans" }}</span>
        </div>
      </UContainer>
    </section>

    <UContainer class="space-y-6 py-7 sm:py-9">
      <div v-if="pending" class="grid gap-5 lg:grid-cols-2">
        <USkeleton v-for="i in 4" :key="i" class="h-52 rounded-lg" />
      </div>

      <div v-else-if="mealPlans.length" class="grid gap-5 lg:grid-cols-2">
        <MealPlanCard
          v-for="(plan, i) in mealPlans"
          :key="plan.id"
          :meal-plan="plan"
          :index="offset + i + 1"
        >
          <MealPlanFormModal :meal-plan="plan" @saved="refresh">
            <UButton
              icon="i-lucide-pencil"
              aria-label="Edit plan"
              variant="ghost"
              color="neutral"
              size="sm"
            />
          </MealPlanFormModal>
          <UButton
            icon="i-lucide-trash"
            aria-label="Delete plan"
            variant="ghost"
            color="error"
            size="sm"
            @click="openDeleteConfirm(plan.id, plan.title)"
          />
        </MealPlanCard>
      </div>

      <div
        v-else
        class="rounded-lg border border-dashed border-default bg-elevated light:bg-cream-50 p-8"
      >
        <UEmpty
          icon="i-lucide-calendar-days"
          title="No meal plans yet"
          description="Start planning your meals for the week and generate shopping lists in one click."
        >
          <template #actions>
            <MealPlanFormModal @saved="refresh">
              <UButton label="Create your first plan" icon="i-lucide-plus" size="md" />
            </MealPlanFormModal>
          </template>
        </UEmpty>
      </div>

      <div v-if="total > limit" class="flex justify-center pt-2">
        <UPagination v-model:page="page" :total="total" :items-per-page="limit" />
      </div>

      <UModal
        v-model:open="confirmModal"
        title="Delete meal plan?"
        :description="`Are you sure you want to delete “${confirmTarget?.title ?? ''}”? This action cannot be undone.`"
      >
        <template #footer>
          <div class="flex w-full justify-end gap-3">
            <UButton label="Cancel" color="neutral" variant="ghost" @click="confirmModal = false" />
            <UButton label="Delete plan" color="error" @click="executeDelete" />
          </div>
        </template>
      </UModal>
    </UContainer>
  </div>
</template>
