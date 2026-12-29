import { createPreloadOnce } from "./preloadOnce";

export const loadManualBuilder = createPreloadOnce(() => import("../components/ManualBuilder"));
