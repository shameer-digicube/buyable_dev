/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as changes from "../changes.js";
import type * as demo from "../demo.js";
import type * as internals from "../internals.js";
import type * as lib_diff from "../lib/diff.js";
import type * as lib_extract from "../lib/extract.js";
import type * as lib_sample from "../lib/sample.js";
import type * as targets from "../targets.js";
import type * as watch from "../watch.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  changes: typeof changes;
  demo: typeof demo;
  internals: typeof internals;
  "lib/diff": typeof lib_diff;
  "lib/extract": typeof lib_extract;
  "lib/sample": typeof lib_sample;
  targets: typeof targets;
  watch: typeof watch;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  contextDev: import("@context-dot-dev/convex/_generated/component.js").ComponentApi<"contextDev">;
};
