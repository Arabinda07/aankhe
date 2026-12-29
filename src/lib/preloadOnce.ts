export function createPreloadOnce<T>(load: () => Promise<T>) {
  let promise: Promise<T> | null = null;

  return () => {
    promise ??= load().catch((error) => {
      promise = null;
      throw error;
    });
    return promise;
  };
}
