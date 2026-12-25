import { useState } from "react";

/** How many times `value` has changed since mount. Use as a key to replay an animation. */
export function useChangeCount(value: unknown): number {
  const [state, setState] = useState({ value, count: 0 });
  if (state.value !== value) setState({ value, count: state.count + 1 });
  return state.count;
}
