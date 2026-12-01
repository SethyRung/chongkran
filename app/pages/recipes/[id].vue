<script lang="ts" setup>
import type { RecipeResponse } from "#shared/types";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

const route = useRoute();
const recipeId = computed(() => route.params.id as string);
const title = useTemplateRef<HTMLHeadingElement>("recipe-title");
const animateTitle = import.meta.client && !useNuxtApp().isHydrating;
const transitioningRecipe = useRecipePhotoTransition();
const { user } = useUserSession();
const toast = useToast();

const {
  data: recipeRes,
  status,
  refresh,
} = await useFetch<ApiResponse<RecipeResponse>>(() => `/api/recipes/${recipeId.value}`);
const recipe = computed(() => recipeRes.value?.data);
const { isSaved, loading: saveLoading, toggle: toggleSave } = useRecipeFavorite(recipeId);

const multiplier = ref(1);
const checked = ref<number[]>([]);
const cooking = ref(false);

if (animateTitle) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  gsap.registerPlugin(SplitText);

  watch(
    [title, reducedMotion],
    ([heading, reduce], [previousHeading], onCleanup) => {
      if (!heading || reduce || heading === previousHeading) return;

      const split = SplitText.create(heading, {
        type: "lines",
        mask: "lines",
        tag: "span",
        autoSplit: true,
        onSplit(text) {
          gsap.set([...text.lines, ...text.masks], { display: "block" });
          return gsap.from(text.lines, {
            yPercent: 100,
            duration: 0.48,
            stagger: 0.09,
            ease: "power3.out",
            onComplete: () => text.revert(),
          });
        },
      });
      onCleanup(() => split.revert());
    },
    { flush: "post" },
  );
}

onMounted(() => {
  watch(
    recipeId,
    () => {
      const quantity = Number(route.query.quantity);
      multiplier.value =
        Number.isInteger(quantity) && quantity >= 1 && quantity <= 10 ? quantity : 1;
      checked.value = [];
      cooking.value = route.query.cook === "1" && !!recipe.value?.steps.length;
    },
    { immediate: true },
  );

  watch(
    () => [recipe.value?.id, user.value?.id],
    async ([id, userId]) => {
      if (!id || !userId || recipe.value?.status !== "approved") return;
      try {
        await $fetch(`/api/recipes/${id}/view`, { method: "PUT" });
      } catch {
        // A view counter failure must not interrupt cooking.
      }
    },
    { immediate: true },
  );
});

useSeoMeta({ title: () => `${recipe.value?.title ?? "Recipe"} · Chongkran` });

const recipeCategory = computed(() => recipe.value?.category);
const categoryId = computed(() =>
  typeof recipeCategory.value === "string" ? recipeCategory.value : "",
);
const { data: categoryDetails } = await useLazyAsyncData(
  () => `recipe-category:${categoryId.value}`,
  async () => {
    const id = categoryId.value;
    if (!id) return {};
    const result = await $fetch(`/api/categories/${encodeURIComponent(id)}`);
    return { category: result.data };
  },
);
const category = computed(() =>
  typeof recipeCategory.value === "string" ? categoryDetails.value?.category : recipeCategory.value,
);

const formattedCookTime = computed(() => {
  if (!recipe.value) return "";
  const time = recipe.value.cookTime;
  if (time < 60) return `${time} min`;
  const hours = Math.floor(time / 60);
  const mins = time % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
});

const isLiked = computed(() => {
  if (!user.value || !recipe.value) return false;
  return recipe.value.likedUserIds?.includes(user.value.id) ?? false;
});

const likeLoading = ref(false);

async function toggleLike() {
  if (!recipe.value || !user.value) {
    toast.add({
      title: "Please log in to like this recipe",
      color: "warning",
      icon: "i-lucide-log-in",
    });
    return;
  }

  try {
    likeLoading.value = true;

    const willUnlike = isLiked.value;

    const res = await $fetch<ApiResponse<string>>(`/api/recipes/${recipe.value.id}/like`, {
      method: "PUT",
    });

    if (res.status.code === ApiResponseCode.Success) {
      await refresh();
      toast.add({
        title: willUnlike ? "Recipe unliked" : "Recipe liked",
        color: "success",
        icon: "i-lucide-heart",
      });
    }
  } catch {
    toast.add({
      title: "Failed to update like",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  } finally {
    likeLoading.value = false;
  }
}

async function shareRecipe() {
  if (!recipe.value) return;

  const url = `${window.location.origin}/recipes/${recipe.value.id}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: recipe.value.title,
        text: recipe.value.description ?? undefined,
        url,
      });
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        await copyToClipboard(url);
      }
    }
  } else {
    await copyToClipboard(url);
  }
}

async function copyToClipboard(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.add({
      title: "Link copied to clipboard",
      color: "success",
      icon: "i-lucide-link",
    });
  } catch {
    toast.add({
      title: "Failed to copy link",
      color: "error",
      icon: "i-lucide-alert-circle",
    });
  }
}
</script>

<template>
  <div v-if="recipe" class="bg-default light:bg-cream-200">
    <section class="relative isolate overflow-hidden bg-ink-950 text-cream-200">
      <UContainer class="lg:flex lg:min-h-88 lg:flex-col lg:justify-center lg:py-8">
        <div class="py-5 lg:py-0" :class="{ 'lg:w-[41%]': recipe.image }">
          <UBreadcrumb
            :items="[
              { label: 'Recipes', to: '/recipes' },
              ...(category ? [{ label: category.name, to: `/categories/${category.id}` }] : []),
            ]"
            :ui="{
              link: 'text-cream-200 underline underline-offset-4 hover:text-white',
              separatorIcon: 'text-cream-400',
            }"
            class="mb-3"
          />
          <h1
            :key="recipe.title"
            ref="recipe-title"
            class="font-display text-[clamp(2.75rem,11vw,4.5rem)] leading-[1.03] font-normal uppercase wrap-anywhere lg:text-[clamp(4.5rem,6.3vw,7rem)]"
          >
            {{ recipe.title }}
          </h1>
          <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base">
            <span v-if="recipe.authorName" class="inline-flex items-center gap-1.5">
              <UIcon name="i-lucide-user-round" class="size-4 shrink-0" />
              {{ recipe.authorName }}
            </span>
            <span
              class="inline-flex items-center gap-1.5"
              :class="{ 'border-s border-cream-200/35 ps-3': recipe.authorName }"
            >
              <UIcon name="i-lucide-clock" class="size-4" /> {{ formattedCookTime }}
            </span>
            <span
              class="inline-flex items-center gap-1.5 border-s border-cream-200/35 ps-3 capitalize"
            >
              <UIcon name="i-lucide-chef-hat" class="size-4" /> {{ recipe.difficulty }}
            </span>
          </div>
          <p v-if="recipe.description" class="mt-3 max-w-lg leading-relaxed wrap-anywhere">
            {{ recipe.description }}
          </p>
        </div>
        <figure
          v-if="recipe.image"
          class="relative isolate -mx-4 aspect-[2.45] overflow-hidden sm:-mx-6 lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:mx-0 lg:aspect-auto lg:w-[57%]"
        >
          <div
            class="absolute inset-0 [clip-path:polygon(0_0,100%_0,100%_100%,0_100%,0_0)] lg:[clip-path:polygon(21%_0,100%_0,100%_100%,0_100%,0_100%)]"
            :class="{ 'opacity-0': transitioningRecipe === recipeId }"
            data-recipe-hero-photo
          >
            <img
              :src="recipe.image"
              :alt="recipe.title"
              fetchpriority="high"
              class="size-full object-cover"
            />
          </div>
        </figure>
        <div
          class="-mx-4 flex flex-wrap items-center gap-2 bg-default px-4 pt-4 text-default light:bg-cream-200 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-5 lg:bg-transparent lg:p-0 lg:text-cream-200 lg:light:bg-transparent"
          :class="{ 'lg:w-[41%]': recipe.image }"
        >
          <UButton
            v-if="recipe.steps.length"
            label="Start cooking"
            size="lg"
            class="min-h-11 w-full justify-center bg-turmeric-400 px-5 font-bold text-ink-950 hover:bg-turmeric-500 active:bg-turmeric-500 lg:w-auto"
            @click="cooking = true"
          />
          <AddToMealPlan
            v-if="recipe.status === 'approved'"
            :recipe="recipe"
            :initial-quantity="multiplier"
          />
          <UButton
            icon="i-lucide-heart"
            color="neutral"
            variant="outline"
            size="lg"
            class="size-11 justify-center bg-transparent text-inherit ring-current/50 lg:hover:bg-white/10 lg:active:bg-white/15"
            :aria-label="isSaved ? 'Remove from favorites' : 'Save to favorites'"
            :aria-pressed="isSaved"
            :loading="saveLoading"
            :ui="{ leadingIcon: isSaved ? 'fill-current' : '' }"
            @click="toggleSave"
          />
        </div>
      </UContainer>
    </section>
    <UContainer class="py-5 sm:py-7">
      <section class="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-7">
        <RecipeIngredients
          v-model:multiplier="multiplier"
          v-model:checked="checked"
          :ingredients="recipe.ingredients"
          class="min-w-0 border-t border-accented pt-4 lg:border-t-0 lg:border-e lg:pe-7 lg:pt-0"
        />
        <div class="min-w-0 border-t border-accented pt-4 lg:border-t-0 lg:pt-0">
          <h2
            class="mb-2 font-display text-3xl leading-[1.12] font-normal text-highlighted uppercase sm:text-4xl"
          >
            Instructions
          </h2>
          <ol class="divide-y divide-accented">
            <li
              v-for="(step, index) in recipe.steps"
              :key="index"
              class="flex items-start gap-3 py-4 sm:gap-4"
            >
              <span
                class="grid size-8 shrink-0 place-items-center rounded-sm bg-turmeric-400 text-sm font-semibold text-ink-950"
                >{{ index + 1 }}</span
              >
              <p class="pt-1 leading-relaxed whitespace-pre-line wrap-anywhere">{{ step }}</p>
            </li>
          </ol>
        </div>
      </section>
      <div class="my-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-accented py-3">
        <UButton
          icon="i-lucide-thumbs-up"
          :label="`${recipe.likes ?? 0} ${(recipe.likes ?? 0) === 1 ? 'like' : 'likes'}`"
          :color="isLiked ? 'primary' : 'neutral'"
          variant="outline"
          class="bg-transparent"
          :loading="likeLoading"
          @click="toggleLike"
        />
        <UButton
          icon="i-lucide-share-2"
          label="Share"
          color="neutral"
          variant="outline"
          class="bg-transparent"
          @click="shareRecipe"
        />
        <span class="inline-flex items-center gap-1.5 text-sm text-muted">
          <UIcon name="i-lucide-eye" class="size-4" /> {{ recipe.views ?? 0 }} views
        </span>
      </div>
      <RecipeReviews v-if="recipe.status === 'approved'" :recipe-id="recipe.id" />
    </UContainer>
    <CookingMode
      v-model:open="cooking"
      v-model:multiplier="multiplier"
      v-model:checked="checked"
      :recipe="recipe"
    />
  </div>
  <UContainer v-else class="py-8">
    <USkeleton v-if="status === 'pending'" class="h-64" />
    <UAlert
      v-else-if="status === 'error'"
      title="Couldn’t load the recipe"
      color="error"
      variant="soft"
      :actions="[{ label: 'Try again', onClick: () => refresh() }]"
    />
    <UEmpty
      v-else
      icon="i-lucide-chef-hat"
      title="Recipe not found"
      :actions="[{ label: 'Browse recipes', to: '/recipes' }]"
    />
  </UContainer>
</template>
