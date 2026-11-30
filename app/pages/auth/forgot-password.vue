<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";

definePageMeta({
  layout: "auth",
});

useHead({
  title: "Forgot password · Chongkran",
  meta: [
    {
      name: "description",
      content:
        "Reset your Chongkran password. Enter your email and we'll send you a link to choose a new one.",
    },
  ],
});

const { authPath } = useAuthDestination();
const router = useRouter();
const submitted = ref(false);
const loading = ref(false);
const errorMessage = ref<string | null>(null);

const schema = z.object({
  email: authEmailSchema,
});

type Schema = z.output<typeof schema>;

const state = reactive<Partial<Schema>>({
  email: "",
});

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const { data } = event;
  loading.value = true;
  errorMessage.value = null;

  try {
    const client = useAuthClient();
    const result = await client?.requestPasswordReset({
      email: data.email,
      redirectTo: router.resolve(authPath("/auth/reset-password")).fullPath,
    });

    if (!result || result.error)
      throw new Error(result?.error?.message ?? "Could not send the reset link.");
    submitted.value = true;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : "Could not send the reset link. Please try again.";
  } finally {
    loading.value = false;
  }
}

function tryAnother() {
  submitted.value = false;
  state.email = "";
  errorMessage.value = null;
}
</script>

<template>
  <div>
    <template v-if="!submitted">
      <header class="mb-7 border-b border-default pb-5">
        <h1
          class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
        >
          Reset password
        </h1>
        <p class="mt-2 text-base text-muted">
          Enter your email and we'll send you a link to choose a new password.
        </p>
      </header>

      <UAlert
        v-if="errorMessage"
        color="error"
        variant="subtle"
        :title="errorMessage"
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

        <UButton
          type="submit"
          label="Send reset link"
          size="xl"
          block
          trailing-icon="i-lucide-arrow-right"
          class="min-h-12 justify-between font-semibold text-ink-950"
          :loading="loading"
        />
      </UForm>
    </template>

    <div v-else>
      <div class="mb-5 grid size-12 place-items-center rounded-md bg-primary/20 text-highlighted">
        <UIcon name="i-lucide-mail-check" class="size-6" />
      </div>
      <h1
        class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
      >
        Check your inbox
      </h1>
      <p class="mt-3 text-base text-muted leading-relaxed">
        We sent a reset link to
        <span class="font-medium text-default break-all">{{ state.email }}</span>. The link expires
        in 1 hour.
      </p>
      <UButton
        label="Try another email"
        color="neutral"
        variant="outline"
        size="md"
        class="mt-6"
        @click="tryAnother"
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
  </div>
</template>
