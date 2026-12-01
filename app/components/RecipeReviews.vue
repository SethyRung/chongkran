<script setup lang="ts">
const props = defineProps<{ recipeId: string }>();
const route = useRoute();
const { user } = useUserSession();
const toast = useToast();

const open = ref(false);
const rating = ref<number>(5);
const comment = ref("");
const error = ref("");
const saving = ref(false);
const page = ref(1);
const limit = 6;

const { data, refresh, status } = await useFetch(() => `/api/reviews/recipe/${props.recipeId}`, {
  query: computed(() => ({ public: "true", limit, offset: (page.value - 1) * limit })),
  lazy: true,
});
const total = computed(() => (isSuccessResponse(data.value) ? (data.value.meta?.total ?? 0) : 0));

async function submit() {
  if (!comment.value.trim() || saving.value) return;
  saving.value = true;
  error.value = "";
  try {
    const result = await $fetch<ApiResponse<ReviewResponse>>(`/api/reviews/${props.recipeId}`, {
      method: "POST",
      body: { rating: rating.value, comment: comment.value.trim() },
    });
    if (!isSuccessResponse(result)) throw new Error(result.status.message);
    open.value = false;
    comment.value = "";
    rating.value = 5;
    if (page.value === 1) await refresh();
    else page.value = 1;
    toast.add({ title: "Review posted", color: "success" });
  } catch {
    error.value = "Couldn’t post your review. Try again.";
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2
          id="recipe-reviews"
          class="font-display text-3xl leading-[1.12] font-normal text-highlighted uppercase sm:text-4xl"
        >
          Reviews
        </h2>
        <span v-if="total" class="text-sm text-muted">
          {{ total }} {{ total === 1 ? "review" : "reviews" }}
        </span>
      </div>
      <UModal v-if="user" v-model:open="open" title="Write a review" :dismissible="!saving">
        <UButton label="Write a review" icon="i-lucide-pencil" color="neutral" variant="outline" />
        <template #body>
          <form class="space-y-4" @submit.prevent="submit">
            <UAlert v-if="error" :title="error" color="error" variant="soft" />
            <UFormField label="Rating" required>
              <USelect v-model="rating" :items="[5, 4, 3, 2, 1]" class="w-full" />
            </UFormField>
            <UFormField label="Your review" required>
              <UTextarea v-model="comment" required class="w-full" />
            </UFormField>
            <div class="flex justify-end gap-2">
              <UButton
                label="Cancel"
                color="neutral"
                variant="ghost"
                :disabled="saving"
                @click="open = false"
              />
              <UButton
                label="Post review"
                type="submit"
                :loading="saving"
                :disabled="!comment.trim()"
              />
            </div>
          </form>
        </template>
      </UModal>
      <UButton
        v-else
        :to="{ path: '/auth/login', query: { redirect: route.fullPath } }"
        label="Sign in to review"
        color="neutral"
        variant="outline"
      />
    </div>
    <USkeleton v-if="status === 'pending'" class="h-24" />
    <UAlert
      v-else-if="status === 'error'"
      title="Couldn’t load reviews"
      color="error"
      variant="soft"
      :actions="[{ label: 'Try again', onClick: () => refresh() }]"
    />
    <ul v-else-if="data?.data?.length" class="divide-y divide-default">
      <li v-for="review in data.data" :key="review.id" class="space-y-2 py-4">
        <div class="flex flex-wrap items-center gap-2">
          <UAvatar :src="review.userAvatar" :alt="review.userName" size="xs" />
          <p class="font-semibold">{{ review.userName || "Home cook" }}</p>
          <span class="ml-auto flex items-center gap-1 text-sm font-semibold text-muted">
            <UIcon name="i-lucide-star" class="size-4 text-primary light:text-primary-800" />
            {{ review.rating }} / 5
          </span>
        </div>
        <p class="whitespace-pre-wrap break-words">{{ review.comment }}</p>
      </li>
    </ul>
    <p v-else class="text-muted">No reviews yet.</p>
    <UPagination
      v-if="total > limit"
      v-model:page="page"
      :items-per-page="limit"
      :total="total"
      class="mt-4 justify-center"
    />
  </section>
</template>
