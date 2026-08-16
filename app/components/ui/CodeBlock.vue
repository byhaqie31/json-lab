<script setup lang="ts">
import type { TokenKind } from '~/composables/useSyntaxHighlight'

const props = withDefaults(
  defineProps<{
    content: string
    language: 'json' | 'yaml'
    lineNumbers?: boolean
    wrap?: boolean
  }>(),
  { lineNumbers: false, wrap: false },
)

const { highlight } = useSyntaxHighlight()

const tokens = computed(() => highlight(props.content, props.language))

const lineCount = computed(() => (props.content ? props.content.split('\n').length : 0))

/** One text node for the whole gutter, not one element per line. */
const gutter = computed(() => Array.from({ length: lineCount.value }, (_, i) => i + 1).join('\n'))

const tokenClass: Record<TokenKind, string> = {
  key: 'text-type-key',
  string: 'text-type-string',
  number: 'text-type-number',
  boolean: 'text-type-boolean',
  null: 'text-type-null italic',
  punct: 'text-text-tertiary',
  comment: 'text-text-tertiary italic',
  plain: '',
}
</script>

<template>
  <div class="flex h-full overflow-auto">
    <pre
      v-if="lineNumbers && lineCount > 0"
      aria-hidden="true"
      class="tabular shrink-0 border-r border-border bg-bg-secondary py-3 pr-3 pl-2 text-right font-mono text-[13px] leading-relaxed text-text-tertiary select-none"
      style="min-width: 3rem"
      >{{ gutter }}</pre>
    <!-- Interpolated, never v-html: a string in the document must not
         be able to become markup. -->
    <pre
      class="flex-1 p-3 font-mono text-[13px] leading-relaxed text-text sm:p-4"
      :class="wrap ? 'break-all whitespace-pre-wrap' : 'whitespace-pre'"
    ><span v-for="(token, i) in tokens" :key="i" :class="tokenClass[token.kind]">{{ token.text }}</span></pre>
  </div>
</template>
