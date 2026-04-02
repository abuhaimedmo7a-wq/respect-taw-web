import { bootstrapDatabase } from "../../prisma/bootstrap-core";

declare global {
  var respectTawBootstrapPromise: Promise<void> | undefined;
}

export function ensureAppBootstrap() {
  if (!global.respectTawBootstrapPromise) {
    global.respectTawBootstrapPromise = bootstrapDatabase().catch((error) => {
      global.respectTawBootstrapPromise = undefined;
      throw error;
    });
  }

  return global.respectTawBootstrapPromise;
}
