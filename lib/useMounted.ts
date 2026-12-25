import { useSyncExternalStore } from "react";

const never = () => () => {};
/** False on the server and during hydration, true in the browser afterwards. */
export const useMounted = () => useSyncExternalStore(never, () => true, () => false);
