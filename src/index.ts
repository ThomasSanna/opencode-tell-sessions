/**
 * OpenCode V2 plugin entry point.
 *
 * V2 loads the module's default export built with `Plugin.define`.
 * No other exports are needed: `ctx.tool.transform` registers both tools.
 */
export { v2plugin as default } from "./adapters/v2.js";
