import { describe, expect, test } from "bun:test";
import * as entry from "../src/index";
import plugin from "../src/index";

describe("smoke", () => {
  test("the module exports only the V2 default plugin", () => {
    expect(Object.keys(entry)).toEqual(["default"]);
    expect(plugin).toBeDefined();
    expect(plugin.id).toBe("opencode-tell-sessions");
    expect(typeof plugin.setup).toBe("function");
  });
});
