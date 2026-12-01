<script setup lang="ts">
defineProps<{ ingredients: IngredientDto[]; hideHeading?: boolean }>();

const multiplier = defineModel<number>("multiplier", { required: true });
const checked = defineModel<number[]>("checked", { required: true });

function toggle(index: number, selected: boolean | "indeterminate") {
  checked.value =
    selected === true ? [...checked.value, index] : checked.value.filter((item) => item !== index);
}
</script>

<template>
  <div>
    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
      <h2
        v-if="!hideHeading"
        class="font-display text-[clamp(2rem,10vw,2.25rem)] leading-[1.12] font-normal text-highlighted uppercase sm:text-[2.625rem]"
      >
        Ingredients
      </h2>
      <div
        class="ms-auto flex items-stretch divide-x divide-default rounded-md border border-accented"
      >
        <UButton
          icon="i-lucide-minus"
          color="neutral"
          variant="ghost"
          aria-label="Decrease recipe quantity"
          class="size-10 justify-center"
          :disabled="multiplier <= 1"
          @click="multiplier--"
        />
        <output class="grid min-w-10 place-items-center px-2 text-sm font-semibold tabular-nums">
          {{ multiplier }}×
        </output>
        <UButton
          icon="i-lucide-plus"
          color="neutral"
          variant="ghost"
          aria-label="Increase recipe quantity"
          class="size-10 justify-center"
          :disabled="multiplier >= 10"
          @click="multiplier++"
        />
      </div>
    </div>
    <ul class="divide-y divide-accented">
      <li v-for="(ingredient, index) in ingredients" :key="index">
        <UCheckbox
          :model-value="checked.includes(index)"
          size="lg"
          :ui="{
            root: 'group items-center',
            base: 'ring-current/50',
            label:
              'flex min-h-11 cursor-pointer items-center justify-between gap-3 py-2.5 text-base font-normal group-has-[[data-state=checked]]:text-muted group-has-[[data-state=checked]]:line-through',
          }"
          @update:model-value="toggle(index, $event)"
        >
          <template #label>
            <span class="min-w-0 wrap-anywhere">{{ ingredient.name }}</span>
            <span class="max-w-[45%] shrink-0 text-end wrap-anywhere tabular-nums">
              {{ scaleQuantity(ingredient.quantity, multiplier) }}
            </span>
          </template>
        </UCheckbox>
      </li>
    </ul>
  </div>
</template>
