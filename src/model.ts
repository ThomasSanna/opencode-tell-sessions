/**
 * Normalized session model used across the runtime adapter, `helpers.ts` and
 * `service.ts`, so pure logic never depends on SDK types.
 */
export interface SessionView {
  id: string;
  title?: string;
  directory?: string;
  created?: number;
  updated: number;
}

/** A searchable, renderable representation of a session. */
export interface SearchHit {
  sessionID: string;
  title?: string;
  created?: number;
  updated: number;
  directory?: string;
  excerpt?: string;
}
