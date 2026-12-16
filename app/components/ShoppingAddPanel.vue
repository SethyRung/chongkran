<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { ShoppingItem } from "#shared/types";
import { z } from "zod";

defineProps<{ saving?: boolean }>();

const emit = defineEmits<{
  add: [payload: Pick<ShoppingItem, "name" | "quantity">, onSuccess: () => void];
}>();

const addSchema = z.object({
  name: z.string("Item name is required").trim().min(1, "Item name is required"),
  quantity: z.string("Quantity is required").trim().min(1, "Quantity is required"),
});

type AddSchema = z.output<typeof addSchema>;

const addState = reactive({
  name: undefined as string | undefined,
  quantity: undefined as string | undefined,
});

function onSubmit({ data }: FormSubmitEvent<AddSchema>) {
  emit("add", { name: data.name, quantity: data.quantity }, () => {
    addState.name = undefined;
    addState.quantity = undefined;
  });
}
</script>

<template>
  <div class="rounded-lg border border-default bg-elevated light:bg-cream-50 p-1.5">
    <div class="rounded-md border border-dashed border-default p-4 sm:p-6 space-y-4">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 class="font-display font-normal uppercase leading-none text-2xl text-highlighted">
          Add to basket
        </h2>
        <p class="text-sm text-muted">Add custom items to your shopping list.</p>
      </div>

      <UForm
        :schema="addSchema"
        :state="addState"
        class="grid items-start gap-3 sm:grid-cols-[2fr_1fr_auto]"
        @submit="onSubmit"
      >
        <UFormField name="name" label="Item" required>
          <UInput
            v-model="addState.name"
            size="lg"
            :ui="{ base: 'h-11' }"
            placeholder="e.g. Lemongrass stalks"
            class="w-full"
          />
        </UFormField>
        <UFormField name="quantity" label="Quantity" required>
          <UInput
            v-model="addState.quantity"
            size="lg"
            :ui="{ base: 'h-11' }"
            placeholder="e.g. 2 stalks"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Submit" :ui="{ label: 'hidden sm:block sm:invisible select-none' }">
          <UButton
            type="submit"
            icon="i-lucide-plus"
            size="lg"
            :loading="saving"
            label="Add item"
            class="h-11 w-full sm:w-auto justify-center px-5 font-semibold"
          />
        </UFormField>
      </UForm>
    </div>
  </div>
</template>
