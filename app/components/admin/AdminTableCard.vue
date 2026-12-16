<script setup lang="ts">
const page = defineModel<number>("page", { required: true });
const limit = defineModel<number>("limit", { required: true });

defineProps<{
  total: number;
  limitOptions: { label: string; value: number }[];
}>();
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-default bg-elevated light:bg-cream-50">
    <slot />
    <div
      class="flex w-full flex-wrap items-center justify-between gap-3 border-t border-dashed border-default px-4 py-3 sm:px-5"
    >
      <USelect v-model="limit" :items="limitOptions" aria-label="Rows per page" size="sm" />
      <UPagination v-model:page="page" :total="total" :items-per-page="limit" />
    </div>
  </div>
</template>
