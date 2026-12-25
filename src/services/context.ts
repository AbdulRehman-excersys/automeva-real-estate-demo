/** Time and identity are passed in so that every command is deterministic under test. */
export interface Context {
  now: Date;
  id: (prefix: string) => string;
  /** Name of the signed-in demo user. */
  user: string;
}
