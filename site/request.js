export function createLatestRequestController(
  AbortControllerClass = AbortController,
) {
  let current = null;

  return {
    begin() {
      if (current) {
        current.abort();
      }
      current = new AbortControllerClass();
      return current;
    },
    cancel() {
      if (current) {
        current.abort();
      }
      current = null;
    },
    isCurrent(controller) {
      return current === controller;
    },
    finish(controller) {
      if (current !== controller) {
        return false;
      }
      current = null;
      return true;
    },
  };
}
