import type { SessionView } from "./model.js";

/**
 * Minimal session access contract implemented by the OpenCode V2 runtime
 * adapter. Keeping this interface independent of the SDK lets the tool logic
 * in `service.ts` stay testable with in-memory fakes.
 */
export interface SessionRuntime {
  /** All sessions the server knows about, as normalized views. */
  listSessions(): Promise<SessionView[]>;

  /** Plain-text content of each message in a session, newest last. */
  messageTexts(sessionID: string): Promise<string[]>;

  /** Inject a fire-and-forget user message (the DM) into a session. */
  send(sessionID: string, text: string): Promise<void>;
}
