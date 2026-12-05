/** Ignore held keys, IME confirmation and browser/OS shortcuts. */
export function isPlainKey(event: Pick<KeyboardEvent, 'defaultPrevented' | 'repeat' | 'isComposing' | 'keyCode' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>) {
  return !event.defaultPrevented && !event.repeat && !event.isComposing && event.keyCode !== 229
    && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
}

/** Single-character shortcuts only work inside the focused exercise. */
export function canUsePracticeShortcut(event: KeyboardEvent, scope: HTMLElement | null) {
  const target = event.target;
  if (!isPlainKey(event) || !(target instanceof HTMLElement) || !scope?.contains(target)) return false;
  if (target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], dialog')) return false;
  if (['Enter', ' '].includes(event.key) && target.closest('button, a, summary, [role="button"]')) return false;
  return true;
}
