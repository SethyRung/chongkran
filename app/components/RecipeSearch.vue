<script setup lang="ts">
const props = defineProps<{ initial?: string }>();
const emit = defineEmits<{ search: [value: string] }>();
const state = reactive({ search: props.initial ?? "" });

watch(
  () => props.initial,
  (value) => (state.search = value ?? ""),
);

function submit() {
  emit("search", state.search.trim());
}
</script>

<template>
  <UForm
    :state="state"
    :loading-auto="false"
    class="flex w-full max-w-xl overflow-hidden rounded-sm"
    role="search"
    method="get"
    @submit="submit"
  >
    <UFormField name="search" class="min-w-0 flex-1">
      <UInput
        v-model="state.search"
        type="search"
        placeholder="Dish or ingredient"
        icon="i-lucide-search"
        size="xl"
        class="flex w-full"
        :ui="{
          base: 'h-12 rounded-none bg-cream-200 text-ink-950 ring-0 placeholder:text-ink-950/65 focus-visible:bg-cream-100 focus-visible:outline-none sm:h-14',
          leadingIcon: 'text-ink-950/60',
        }"
      />
    </UFormField>
    <UButton
      type="submit"
      label="Search"
      size="xl"
      class="shrink-0 px-3 sm:px-5 font-display cursor-pointer gap-1.5 rounded-none bg-turmeric-400 text-lg font-normal uppercase text-ink-950 outline-ink-950 hover:bg-turmeric-300 focus-visible:-outline-offset-4 active:bg-turmeric-300"
    />
  </UForm>
</template>
