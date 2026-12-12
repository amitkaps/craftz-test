/** @prose
 * # The build
 *
 * One Vite+ config packs the package, builds the site and checks it. `vp pack` writes ESM with
 * its types, and runs publint, which fails the build on a package npm would serve badly.
 *
 * `vp build` builds the site from `index.html` into `dist/`, which
 * [cloudflare.config.ts](cloudflare.config.ts) names, and `pnpm ship` uploads it. The format,
 * lint and browsers are the ones [craftz's rules](https://craftz.amitkaps.com/docs/rules.md) ask
 * every config to write out.
 */
import { defineConfig } from "vite-plus";

export default defineConfig({
  // The site is the folder `prose build` writes.
  publicDir: ".prose",

  pack: {
    entry: ["src/index.ts"],
    format: ["esm"],
    platform: "node",
    // Oxc writes the types, so there's no typescript dependency, and fails on an export
    // whose type isn't written out.
    dts: { generator: "oxc" },
    clean: true,
    fixedExtension: false,
    publint: { strict: true },
  },

  test: {
    expect: { requireAssertions: true },
    include: ["tests/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/.git/**", ".claude/worktrees/**"],
  },

  lint: {
    plugins: ["typescript", "unicorn", "import"],
    categories: { correctness: "error" },
    options: { typeAware: true, typeCheck: true },
    rules: {
      "no-empty": "error",
      "no-case-declarations": "error",
      "import/no-empty-named-blocks": "error",
      "typescript/no-unnecessary-type-assertion": "error",
      "typescript/no-unnecessary-condition": "error",
      "typescript/no-floating-promises": "error",
      "typescript/no-misused-promises": "error",
      "typescript/await-thenable": "error",
      "typescript/no-base-to-string": "error",
      "typescript/no-deprecated": "error",
      "typescript/require-array-sort-compare": "error",
      "typescript/restrict-template-expressions": "error",
      "typescript/no-unsafe-enum-comparison": "error",
      "typescript/only-throw-error": "error",
      "typescript/no-redundant-type-constituents": "error",
      "typescript/restrict-plus-operands": "error",
      "typescript/unbound-method": "error",
      "typescript/prefer-promise-reject-errors": "error",
      "typescript/no-unsafe-function-type": "error",
      "typescript/no-misused-spread": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-unsafe-return": "error",
      "typescript/no-unsafe-argument": "error",
      "typescript/use-unknown-in-catch-callback-variable": "error",
      "typescript/no-unsafe-assignment": "error",
      "typescript/no-unsafe-member-access": "error",
      "typescript/no-unsafe-call": "error",
      "typescript/no-unnecessary-type-parameters": "error",
      "typescript/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },

  fmt: { proseWrap: "never" },

  build: { target: ["chrome150", "edge150", "firefox153", "safari18.6", "ios18.6"] },

  /** @prose
   * # Verify
   *
   * `verify` runs `all`, whose tasks run side by side, as
   * [craftz's rules](https://craftz.amitkaps.com/docs/rules.md#scripts-verify) say. The site's
   * build empties `dist/`, where `vp pack` writes too, so it's the `web` task, which waits for
   * `build`. The site is what's left in `dist/`.
   */
  run: {
    cache: { scripts: false, tasks: true },
    tasks: {
      web: { command: "vp build", dependsOn: ["built"] },
      all: { command: "true", dependsOn: ["checked", "tested", "built", "web"], cache: false },
      tested: { command: "pnpm run test", cache: { input: [{ auto: true }, "!dist/**"] } },
      built: { command: "pnpm run build" },
      checked: {
        command: "pnpm run check",
        cache: { input: [{ auto: true }, "!dist/**"], env: ["CRAFTZ_PACKED"] },
      },
    },
  },
});
