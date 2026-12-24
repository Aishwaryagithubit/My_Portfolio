/** Tracks unsaved changes so the browser can warn before leaving the page. */
let isDirty: (() => boolean) | null = null;

export const setDirtyGuard = (fn: (() => boolean) | null) => {
  isDirty = fn;
};

export const hasUnsavedChanges = () => Boolean(isDirty?.());
