# JSONLab

A 100% client-side JSON toolkit: beautify, minify, validate, explore as a tree, and convert
between JSON and YAML. Nothing leaves the browser — no backend, no API calls, no analytics.

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Script                 | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Dev server with hot reload                    |
| `npm run build`        | Production build                              |
| `npm run preview`      | Serve the production build locally            |
| `npm run typecheck`    | `vue-tsc` over the whole project, strict mode |
| `npm run lint`         | ESLint (`lint:fix` to autofix)                |
| `npm run format`       | Prettier write (`format:check` to verify)     |
| `npm test`             | Vitest, single run (`test:watch` to watch)    |

## Architecture

```
app/
  assets/css/main.css     all design tokens; no colour is defined anywhere else
  components/
    editor/               the input surface
    shell/                top bar, action bar, status bar, toasts
    ui/                   reusable primitives: button, pill group, toggle
    viewer/               formatted, tree, minified, convert
  composables/            all logic lives here; components only render
  pages/index.vue         layout and orchestration
  utils/                  pure helpers (error mapping, comment stripping)
shared/types/             types shared between app and (future) server
test/                     Vitest specs
```

Components are grouped by **where they are used**, not by atomic level. Something moves into
`ui/` when a third caller appears, not a second.

### Logic lives in composables

`app/pages/index.vue` holds state and wiring; it contains no parsing, formatting, or
conversion logic. Every transformation is a composable:

| Composable          | Responsibility                                    |
| ------------------- | ------------------------------------------------- |
| `useJsonParser`     | parse / validate / beautify / minify              |
| `useYamlConverter`  | JSON ⇄ YAML, with lossiness reporting             |
| `useJsonTree`       | flatten a document into visible rows              |
| `useJsonStats`      | key, value, depth and byte counts                 |
| `usePathFinder`     | build copyable access paths                       |
| `useTheme`          | light/dark, persisted, seeded from the OS         |
| `useClipboard`      | copy/paste with a fallback                        |
| `useToast`          | transient messages                                |

The conversion composable is written as pure functions with no Vue reactivity inside, which
is why it can be unit-tested directly in a `node` environment with no component harness.

## Decisions and trade-offs

**Conversion is honest about what it costs.** YAML expresses things JSON cannot: comments,
anchors and aliases, multi-document streams, non-string mapping keys. Rather than silently
discarding them, every lossy transformation raises a visible notice explaining what changed.
Conversion is never blocked — the user decides whether the loss is acceptable.

**YAML cannot indent with tabs.** The app's shared indent setting offers Tab because JSON
allows it. On the YAML side that would emit a document that does not parse, so two spaces are
substituted and the substitution is reported.

**The tree is flat, not recursive.** Rows are computed as a flat list of *visible* nodes. This
gives arrow-key navigation for free (an index step rather than a tree walk), makes a collapsed
subtree cost nothing to render, and removes the nested transition that previously needed a
`max-h-[10000px]` magic number to animate. The flattening loop is iterative, so a
pathologically deep document cannot overflow the stack.

**Parsed data uses `shallowRef`.** The document is replaced wholesale and never mutated in
place, so deep reactivity would walk every node of a large payload for no benefit.

**Comments in JSON input are tolerated.** Payloads copied out of Postman and editors routinely
carry `//` notes. A small tokenizer strips them before parsing — string-aware, so
`"http://example.com"` survives. Line breaks are preserved so reported error positions stay
accurate. Comments cannot round-trip back out, because JSON has nowhere to put them.

**On phones the split becomes a switch.** Below `md`, two stacked panes would each get about a
third of a 375px viewport. Instead one pane shows at a time with an Input/Output switch, and
Beautify or Minify moves you to the output automatically.

**Syntax highlighting is hand-rolled, and capped.** Output panes tokenise JSON and YAML so
keys, strings, numbers, literals, and comments are distinguishable at a glance. A JSON string
is classified as a *key* when the next non-whitespace character after it is a colon — that
single lookahead is what separates names from values. The tokenisers never throw, because the
formatted pane also renders text the parser rejected, and they are lossless: reassembling the
tokens reproduces the input byte for byte, which is asserted in the tests.

Highlighting costs one DOM element per token, so above 300k characters the tokeniser returns a
single plain run. Uncoloured text beats a tab that stops responding. Tokens are interpolated,
never injected with `v-html`, so a string in the user's document cannot become an element.

**No editor library.** The requirement to avoid CodeMirror/Monaco was kept. The textarea gains
a gutter rendered as a single text node rather than one element per line — at 50k lines the
element-per-line approach costs 50k DOM nodes and visibly stalls the browser.

## Accessibility

- Contrast ratios were computed, not estimated; every value is annotated in `main.css`. Several
  of the original light-mode syntax colours failed 4.5:1 and were replaced.
- The tree is a real tree: `role="tree"`/`treeitem`, `aria-level`, `aria-expanded`, roving
  tabindex, and up/down/left/right/Home/End navigation.
- The indent selector is a radiogroup with arrow-key movement, replacing a native `<select>`.
- Validity and toasts are announced through polite live regions.
- Every interactive element is at least 44×44px on touch and shows a visible focus ring.
- `prefers-reduced-motion` skips entrances rather than degrading them.

## Known gaps

- The status bar validates against JSON even while the Convert panel is set to YAML → JSON.
  Promoting "input format" to a top-level concept is the right fix and is described in the
  pull request.
- YAML → JSON reports only the first parse error, not a full list.
- Only the conversion layer has test coverage, per the brief's scope.
