<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";

definePageMeta({
  layout: "auth",
});

useHead({
  title: "Create account · Chongkran",
  meta: [
    {
      name: "description",
      content:
        "Join Chongkran — a community-driven recipe platform where home cooks discover, create, and share culinary creations.",
    },
  ],
});

const toast = useToast();
const { destination, authPath } = useAuthDestination();
const signUpEmail = useSignUp("email");

const showPassword = ref(false);
const showConfirmPassword = ref(false);

const authError = computed(() => humaniseAuthError(signUpEmail.error.value));

const isSubmitting = computed(() => signUpEmail.status.value === "pending");

const schema = z
  .object({
    firstName: z.string().min(2, {
      error: ({ input }) =>
        input === "" ? "Enter your first name." : "Use at least 2 characters for your first name.",
    }),
    lastName: z.string().min(2, {
      error: ({ input }) =>
        input === "" ? "Enter your last name." : "Use at least 2 characters for your last name.",
    }),
    email: authEmailSchema,
    password: z.string().min(8, {
      error: ({ input }) =>
        input === "" ? "Create a password." : "Use at least 8 characters for your password.",
    }),
    confirmPassword: z.string().min(1, "Enter your password again."),
    terms: z.boolean().refine((v) => v === true, {
      message: "Check the box to accept the Terms of Service and Privacy Policy.",
    }),
  })
  .refine(
    ({ password, confirmPassword }) =>
      !password || !confirmPassword || password === confirmPassword,
    {
      message: "Enter the same password in both fields.",
      path: ["confirmPassword"],
    },
  );

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  terms: false,
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const { data } = event;

  await signUpEmail.execute({
    email: data.email,
    callbackURL: destination.value,
    password: data.password,
    name: `${data.firstName} ${data.lastName}`.trim(),
    ...({ firstName: data.firstName, lastName: data.lastName } as Record<string, unknown>),
  });

  if (signUpEmail.error.value) return;

  toast.add({
    title: "Account created!",
    description: "Check your inbox to verify your email.",
    color: "success",
    icon: "i-lucide-check-circle",
  });

  await navigateTo(authPath("/auth/verify-email", { email: data.email }));
}
</script>

<template>
  <div>
    <header class="mb-7">
      <h1
        class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
      >
        Create account
      </h1>
      <p class="mt-2 text-base text-muted">
        Save your favorite recipes and plan what to cook next.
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
      <div class="grid grid-cols-2 gap-3">
        <UFormField name="firstName" label="First name">
          <UInput v-model="state.firstName" size="lg" autocomplete="given-name" />
        </UFormField>

        <UFormField name="lastName" label="Last name">
          <UInput v-model="state.lastName" size="lg" autocomplete="family-name" />
        </UFormField>
      </div>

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
          <span class="text-xs text-muted">At least 8 characters</span>
        </template>
        <UInput
          v-model="state.password"
          :type="showPassword ? 'text' : 'password'"
          size="lg"
          autocomplete="new-password"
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

      <UFormField name="confirmPassword" label="Confirm password">
        <UInput
          v-model="state.confirmPassword"
          :type="showConfirmPassword ? 'text' : 'password'"
          size="lg"
          autocomplete="new-password"
        >
          <template #trailing>
            <UButton
              type="button"
              :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :title="
                showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'
              "
              color="neutral"
              variant="ghost"
              size="sm"
              @click="showConfirmPassword = !showConfirmPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <UFormField name="terms">
        <UCheckbox v-model="state.terms" color="primary">
          <template #label>
            <span class="text-sm text-toned">
              I agree to the
              <span class="font-medium text-highlighted">Terms of Service</span>
              and
              <span class="font-medium text-highlighted">Privacy Policy</span>.
            </span>
          </template>
        </UCheckbox>
      </UFormField>

      <UButton
        type="submit"
        label="Create account"
        size="xl"
        block
        trailing-icon="i-lucide-arrow-right"
        class="min-h-12 justify-between font-semibold text-ink-950"
        :loading="isSubmitting"
      />
    </UForm>

    <p class="mt-6 border-t border-default pt-5 text-sm text-toned">
      Already have an account?
      <NuxtLink
        :to="authPath('/auth/login')"
        class="font-semibold text-highlighted underline underline-offset-4 hover:text-toned"
      >
        Sign in
      </NuxtLink>
    </p>
  </div>
</template>
