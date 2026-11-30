<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";

definePageMeta({
  layout: "auth",
});

useHead({
  title: "Sign in · Chongkran",
  meta: [
    {
      name: "description",
      content:
        "Sign in to your Chongkran account to discover, create, and share recipes with home cooks around the world.",
    },
  ],
});

const { destination, authPath } = useAuthDestination();
const signInEmail = useSignIn("email");

const showPassword = ref(false);

const authError = computed(() => humaniseAuthError(signInEmail.error.value));

const isSubmitting = computed(() => signInEmail.status.value === "pending");

const schema = z.object({
  email: authEmailSchema,
  password: z.string().min(8, {
    error: ({ input }) =>
      input === ""
        ? "Enter your password."
        : "Check your password. It should have at least 8 characters.",
  }),
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  email: "",
  password: "",
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const { data } = event;

  await signInEmail.execute({
    email: data.email,
    password: data.password,
  });

  if (signInEmail.error.value) {
    if (signInEmail.error.value.code === "EMAIL_NOT_VERIFIED") {
      await navigateTo(authPath("/auth/verify-email", { email: data.email }));
    }
    return;
  }

  await navigateTo(destination.value);
}
</script>

<template>
  <div>
    <header class="mb-7">
      <h1
        class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
      >
        Sign in
      </h1>
      <p class="mt-2 text-base text-muted">
        Pick up where you left off with your recipes and meal plans.
      </p>
    </header>

    <UAlert
      v-if="authError"
      color="error"
      variant="subtle"
      :title="authError.title"
      :description="authError.description"
      icon="i-lucide-alert-circle"
      class="mb-6"
    />

    <UForm :schema="schema" :state="state" class="space-y-5" novalidate @submit="onSubmit">
      <UFormField name="email" label="Email">
        <UInput
          v-model="state.email"
          type="email"
          placeholder="you@example.com"
          size="lg"
          autocomplete="email"
        />
      </UFormField>

      <UFormField name="password" label="Password">
        <template #hint>
          <NuxtLink
            :to="authPath('/auth/forgot-password')"
            class="font-medium text-highlighted underline underline-offset-4 hover:text-toned"
          >
            Forgot password?
          </NuxtLink>
        </template>
        <UInput
          v-model="state.password"
          :type="showPassword ? 'text' : 'password'"
          size="lg"
          autocomplete="current-password"
        >
          <template #trailing>
            <UButton
              type="button"
              :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :title="showPassword ? 'Hide password' : 'Show password'"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="showPassword = !showPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <UButton
        type="submit"
        label="Sign in"
        size="xl"
        block
        trailing-icon="i-lucide-arrow-right"
        class="min-h-12 justify-between font-semibold text-ink-950"
        :loading="isSubmitting"
      />
    </UForm>

    <p class="mt-6 border-t border-default pt-5 text-sm text-toned">
      Don't have an account?
      <NuxtLink
        :to="authPath('/auth/register')"
        class="font-semibold text-highlighted underline underline-offset-4 hover:text-toned"
      >
        Create an account
      </NuxtLink>
    </p>
  </div>
</template>
