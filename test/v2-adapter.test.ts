import { describe, expect, test } from "bun:test";
import plugin from "../src/index";
import { SEND_TOOL_DESCRIPTION, SEARCH_TOOL_DESCRIPTION } from "../src/text";

interface StandardJsonSchemaCapable {
  readonly "~standard"?: {
    readonly jsonSchema?: {
      readonly input: (options: { target: string }) => Record<string, unknown>;
    };
  };
}

interface RegisteredTool {
  readonly name: string;
  readonly description: string;
  readonly input: StandardJsonSchemaCapable;
}

function compileInput(input: StandardJsonSchemaCapable): Record<string, unknown> {
  const jsonSchema = input["~standard"]?.jsonSchema;
  if (!jsonSchema) {
    throw new Error("Tool input schema cannot produce Standard JSON Schema");
  }
  return jsonSchema.input({ target: "draft-2020-12" });
}

describe("V2 tool registration", () => {
  test("registers both tools with Standard JSON Schema inputs", async () => {
    const added: RegisteredTool[] = [];
    const fakeCtx = {
      session: { prompt: async () => undefined },
      tool: {
        transform: async (
          register: (editor: { add: (tool: RegisteredTool) => void }) => void,
        ) => {
          register({ add: (tool) => added.push(tool) });
        },
      },
    };

    await plugin.setup(fakeCtx as unknown as Parameters<typeof plugin.setup>[0]);

    expect(added.map((t) => t.name)).toEqual(["session_search", "session_send"]);
    expect(added[0].description).toBe(SEARCH_TOOL_DESCRIPTION);
    expect(added[1].description).toBe(SEND_TOOL_DESCRIPTION);

    const search = compileInput(added[0].input);
    expect(search["type"]).toBe("object");
    expect(search["additionalProperties"]).toBe(false);
    expect(search["required"]).toEqual(["query"]);
    const limit = (search["properties"] as Record<string, unknown>)["limit"] as Record<
      string,
      unknown
    >;
    expect(limit).toMatchObject({
      type: "integer",
      minimum: 1,
      maximum: 20,
      description: "Maximum number of sessions (default 10)",
    });

    const send = compileInput(added[1].input);
    expect(send["type"]).toBe("object");
    expect(send["additionalProperties"]).toBe(false);
    expect(send["required"]).toEqual(["target", "message"]);
  });
});
