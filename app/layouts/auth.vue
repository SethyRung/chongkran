<template>
  <div class="min-h-dvh bg-default">
    <header class="bg-ink-950 text-cream-200">
      <UContainer class="flex h-(--ui-header-height) items-center justify-between">
        <NuxtLink to="/"><BrandMark /></NuxtLink>
        <UColorModeButton class="text-cream-200 hover:bg-white/10" />
      </UContainer>
    </header>

    <div class="grid min-h-[calc(100dvh-var(--ui-header-height))] lg:grid-cols-[11fr_9fr]">
      <main class="grid content-center px-5 py-9 sm:px-12 sm:py-12 light:bg-cream-200">
        <div class="mx-auto w-full max-w-md min-w-0">
          <UTheme
            :ui="{
              input: { root: 'w-full', base: 'min-h-12 bg-default text-base ring-accented' },
              formField: { label: 'font-semibold' },
            }"
          >
            <slot />
          </UTheme>
        </div>
      </main>

      <aside
        class="relative isolate hidden overflow-hidden bg-ink-950 lg:grid lg:place-items-center"
      >
        <div
          class="absolute inset-0 -z-10 bg-chili-700 [clip-path:polygon(80%_0,100%_0,100%_100%,0_100%)]"
        />
        <img
          src="/images/food/nom-banh-chok.webp"
          alt=""
          class="absolute w-[115%] max-w-none"
          width="1200"
          height="800"
        />
      </aside>
    </div>
  </div>
</template>
