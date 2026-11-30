<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";

definePageMeta({
  layout: "auth",
});

useHead({
  title: "Set new password · Chongkran",
  meta: [
    {
      name: "description",
      content: "Choose a new password for your Chongkran account.",
    },
  ],
});

const route = useRoute();
const { authPath } = useAuthDestination();

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const loading = ref(false);
const errorMessage = ref<string | null>(null);

const token = computed(() => {
  const raw = route.query.token;
  return typeof raw === "string" ? raw : "";
});

const hasToken = computed(() => token.value.length > 0);

const schema = z
  .object({
    password: z.string().min(8, {
      error: ({ input }) =>
        input === "" ? "Enter a new password." : "Use at least 8 characters for your new password.",
    }),
    confirmPassword: z.string().min(1, "Enter your new password again."),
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
  password: "",
  confirmPassword: "",
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const { data } = event;
  if (!token.value) return;

  loading.value = true;
  errorMessage.value = null;
  try {
    const client = useAuthClient();
    const result = await client?.resetPassword({
      newPassword: data.password,
      token: token.value,
    });

    if (!result || result.error)
      throw new Error(result?.error?.message ?? "Could not update the password.");
    await navigateTo(authPath("/auth/login"));
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "Could not update the password. Please try again.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div>
    <template v-if="!hasToken">
      <div>
        <div class="mb-5 grid size-12 place-items-center rounded-md bg-error/10 text-error">
          <UIcon name="i-lucide-alert-circle" class="size-6" />
        </div>
        <h1
          class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
        >
          Link is missing
        </h1>
        <p class="mt-3 text-base text-muted leading-relaxed">
          This reset link is invalid or has expired. Request a fresh one and we'll send it straight
          to your inbox.
        </p>
        <UButton
          label="Request a new link"
          size="xl"
          block
          trailing-icon="i-lucide-arrow-right"
          :to="authPath('/auth/forgot-password')"
          class="mt-6 min-h-12 justify-between font-semibold text-ink-950"
        />
      </div>

      <p class="mt-6 border-t border-default pt-5 text-sm">
        <NuxtLink
          :to="authPath('/auth/login')"
          class="inline-flex items-center gap-1.5 font-semibold text-highlighted underline underline-offset-4 hover:text-toned"
        >
          <UIcon name="i-lucide-arrow-left" class="size-4" />
          Back to sign in
        </NuxtLink>
      </p>
    </template>

    <template v-else>
      <header class="mb-7 border-b border-default pb-5">
        <h1
          class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
        >
          New password
        </h1>
        <p class="mt-2 text-base text-muted">Pick something strong — at least 8 characters.</p>
      </header>

      <UAlert
        v-if="errorMessage"
        color="error"
        variant="subtle"
        :title="errorMessage"
        icon="i-lucide-alert-circle"
        class="mb-6"
      />

      <UForm :schema="schema" :state="state" class="space-y-5" @submit="onSubmit">
        <UFormField name="password" label="New password">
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

        <UFormField name="confirmPassword" label="Confirm new password">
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

        <UButton
          type="submit"
          label="Update password"
          size="xl"
          block
          trailing-icon="i-lucide-arrow-right"
          class="min-h-12 justify-between font-semibold text-ink-950"
          :loading="loading"
        />
      </UForm>
    </template>
  </div>
</template>
