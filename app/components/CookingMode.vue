<script setup lang="ts">
const props = defineProps<{ recipe: RecipeResponse }>();
const open = defineModel<boolean>("open", { required: true });
const multiplier = defineModel<number>("multiplier", { required: true });
const checked = defineModel<number[]>("checked", { required: true });

const step = ref(0);
const heading = useTemplateRef<HTMLHeadingElement>("step-heading");
const lastStep = computed(() => step.value === props.recipe.steps.length - 1);
const wide = useMediaQuery("(min-width: 64rem)");

function move(offset: number) {
  step.value += offset;
  nextTick(() => heading.value?.focus());
}

watch(open, (value) => {
  if (value) step.value = 0;
});
</script>

<template>
  <UModal
    v-model:open="open"
    :title="recipe.title"
    description="Cooking mode"
    :close="false"
    fullscreen
    :ui="{
      content: 'divide-y-0 bg-default light:bg-cream-200',
      header:
        'grid shrink-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 bg-ink-950 px-4 py-3 text-cream-200 sm:gap-y-4 sm:px-6 sm:py-4 lg:px-[max(2rem,calc((100%-68rem)/2))]',
      title:
        'line-clamp-2 font-display text-2xl leading-tight font-normal text-cream-200 uppercase wrap-anywhere sm:text-4xl',
      description: 'sr-only',
      body: 'min-h-0 overscroll-contain p-0 sm:p-0',
      footer:
        'shrink-0 border-t border-accented bg-elevated px-0 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] light:bg-cream-50 sm:px-0',
    }"
  >
    <template #actions>
      <UButton
        label="Exit cooking"
        trailing-icon="i-lucide-x"
        color="neutral"
        variant="outline"
        class="min-h-11 bg-transparent text-cream-200 ring-cream-200/35 hover:bg-white/10 active:bg-white/15"
        @click="open = false"
      />
      <div class="col-span-full space-y-2">
        <div class="text-sm font-semibold text-cream-200 tabular-nums sm:text-base">
          Step <span class="text-turmeric-400">{{ step + 1 }}</span> of {{ recipe.steps.length }}
        </div>
        <UProgress
          aria-label="Cooking progress"
          :model-value="step + 1"
          :max="recipe.steps.length"
          size="sm"
          :ui="{ base: 'bg-cream-200/20', indicator: 'bg-turmeric-400' }"
        />
      </div>
    </template>

    <template #body>
      <div
        class="mx-auto grid max-w-6xl items-start gap-7 px-4 py-6 sm:gap-9 sm:px-6 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,22rem)] lg:gap-12 lg:px-8 lg:py-12"
      >
        <h2
          ref="step-heading"
          tabindex="-1"
          class="min-w-0 border-s-4 border-turmeric-400 ps-4 text-[clamp(1.75rem,6vw,2.25rem)] leading-snug font-semibold whitespace-pre-line text-highlighted wrap-anywhere sm:ps-5 lg:text-[clamp(2rem,3vw,2.75rem)]"
        >
          {{ recipe.steps[step] }}
        </h2>
        <details
          :open="wide"
          class="group rounded-md border border-accented bg-elevated light:bg-cream-50"
        >
          <summary
            class="flex min-h-14 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 [&::-webkit-details-marker]:hidden"
          >
            <span class="font-display text-2xl leading-tight text-highlighted uppercase">
              Ingredients
            </span>
            <span class="inline-flex items-center gap-2 text-sm text-muted tabular-nums">
              {{ checked.length }}/{{ recipe.ingredients.length }} checked
              <UIcon name="i-lucide-chevron-down" class="size-4 group-open:rotate-180" />
            </span>
          </summary>
          <RecipeIngredients
            v-model:multiplier="multiplier"
            v-model:checked="checked"
            :ingredients="recipe.ingredients"
            hide-heading
            class="border-t border-accented px-4 pt-3 pb-1"
          />
        </details>
      </div>
    </template>

    <template #footer>
      <div class="mx-auto flex w-full max-w-6xl justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <UButton
          label="Back"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          size="lg"
          class="min-h-12 justify-center px-4 sm:min-w-32"
          :disabled="step === 0"
          @click="move(-1)"
        />
        <UButton
          v-if="lastStep"
          label="Finish cooking"
          size="lg"
          trailing-icon="i-lucide-check"
          class="min-h-12 flex-1 justify-center bg-turmeric-400 px-4 font-semibold text-ink-950 hover:bg-turmeric-500 active:bg-turmeric-500 sm:min-w-44 sm:flex-none"
          @click="open = false"
        />
        <UButton
          v-else
          label="Next step"
          size="lg"
          trailing-icon="i-lucide-arrow-right"
          class="min-h-12 flex-1 justify-center bg-turmeric-400 px-4 font-semibold text-ink-950 hover:bg-turmeric-500 active:bg-turmeric-500 sm:min-w-44 sm:flex-none"
          @click="move(1)"
        />
      </div>
    </template>
  </UModal>
</template>
