<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { z } from "zod";

definePageMeta({ layout: "auth" });

useSeoMeta({ title: "Verify email · Chongkran" });

const route = useRoute();
const client = useAuthClient();
const { destination, authPath } = useAuthDestination();
const schema = z.object({ email: authEmailSchema });
const state = reactive({ email: typeof route.query.email === "string" ? route.query.email : "" });
const loading = ref(false);
const sent = ref(false);
const error = ref("");
const lastSent = ref(0);
const timestamp = ref(Date.now());
useIntervalFn(() => (timestamp.value = Date.now()), 1000);
const cooldown = computed(() =>
  Math.max(0, Math.ceil((lastSent.value + 30_000 - timestamp.value) / 1000)),
);

async function resend({ data }: FormSubmitEvent<z.output<typeof schema>>) {
  if (loading.value || cooldown.value) return;
  loading.value = true;
  error.value = "";
  try {
    const result = await client?.sendVerificationEmail({
      email: data.email,
      callbackURL: destination.value,
    });
    if (!result || result.error)
      throw new Error(result?.error?.message ?? "Couldn’t send a verification email.");
    sent.value = true;
    lastSent.value = Date.now();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "Couldn’t send a verification email.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div>
    <header class="mb-7 border-b border-default pb-5">
      <h1
        class="font-display font-normal leading-[1.02] uppercase text-5xl text-highlighted sm:text-6xl"
      >
        Verify email
      </h1>
      <p class="mt-2 text-base text-muted">Open the link in your email to verify your account.</p>
    </header>
    <UForm :schema="schema" :state="state" class="space-y-5" novalidate @submit="resend">
      <UAlert v-if="error" :title="error" color="error" variant="soft" />
      <UAlert
        v-else-if="sent"
        title="Check your inbox"
        description="A new verification link is on its way."
        color="success"
        variant="soft"
      />
      <UFormField name="email" label="Email" required>
        <UInput
          v-model="state.email"
          type="email"
          placeholder="you@example.com"
          size="lg"
          autocomplete="email"
          required
        />
      </UFormField>
      <UButton
        type="submit"
        :label="cooldown ? `Resend in ${cooldown}s` : 'Resend email'"
        block
        size="xl"
        trailing-icon="i-lucide-arrow-right"
        class="min-h-12 justify-between font-semibold text-ink-950"
        :disabled="!!cooldown"
        :loading="loading"
      />
    </UForm>
    <div class="mt-6 flex flex-wrap justify-between gap-3 border-t border-default pt-5 text-sm">
      <NuxtLink
        :to="authPath('/auth/register')"
        class="font-semibold text-highlighted underline underline-offset-4 hover:text-toned"
        >Use a different email</NuxtLink
      >
      <NuxtLink
        :to="authPath('/auth/login')"
        class="font-semibold text-highlighted underline underline-offset-4 hover:text-toned"
        >Back to sign in</NuxtLink
      >
    </div>
  </div>
</template>
