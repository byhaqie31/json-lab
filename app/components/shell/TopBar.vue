<script setup lang="ts">
const { isDark, toggle: toggleTheme } = useTheme()
</script>

<template>
  <header
    class="relative flex items-center justify-between gap-3 border-b border-border bg-bg-secondary px-3 py-3 sm:px-4"
  >
    <!-- The single aurora accent in the app. -->
    <span
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[var(--grad-aurora-violet)] via-[var(--grad-aurora-indigo)] to-[var(--grad-aurora-cyan)] opacity-60"
    />

    <div class="min-w-0">
      <h1 class="flex items-baseline gap-1.5 text-xl font-semibold sm:text-2xl">
        <span class="font-mono text-accent">{ }</span>
        <span class="truncate text-text">JSONLab</span>
      </h1>
      <p class="mt-0.5 hidden text-[12px] text-text-secondary sm:block">
        Developer-first JSON toolkit
      </p>
    </div>

    <div class="flex shrink-0 items-center gap-2">
      <button
        type="button"
        class="inline-flex size-11 items-center justify-center rounded-lg border border-border-strong text-text-secondary transition-colors duration-150 ease-out hover:bg-bg-elevated hover:text-text"
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        @click="toggleTheme"
      >
        <svg
          v-if="isDark"
          xmlns="http://www.w3.org/2000/svg"
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>

      <a
        href="https://github.com/byhaqie31/json-lab"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View JSONLab on GitHub (opens in a new tab)"
        class="inline-flex size-11 items-center justify-center rounded-lg border border-border-strong text-text-secondary transition-colors duration-150 ease-out hover:bg-bg-elevated hover:text-text"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="size-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
          />
        </svg>
      </a>
    </div>
  </header>
</template>
