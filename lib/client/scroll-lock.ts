const SCROLL_LOCK_COUNT_KEY = 'cwtScrollLockCount';
const BODY_PREVIOUS_OVERFLOW_KEY = 'cwtBodyOverflowBeforeLock';
const HTML_PREVIOUS_OVERFLOW_KEY = 'cwtHtmlOverflowBeforeLock';

function getLockCount(): number {
  const raw = document.body.dataset[SCROLL_LOCK_COUNT_KEY];
  const parsed = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function setLockCount(value: number): void {
  if (value <= 0) {
    delete document.body.dataset[SCROLL_LOCK_COUNT_KEY];
    return;
  }

  document.body.dataset[SCROLL_LOCK_COUNT_KEY] = String(value);
}

function applyLock(): void {
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
}

function restoreOverflow(): void {
  const previousBodyOverflow = document.body.dataset[BODY_PREVIOUS_OVERFLOW_KEY];
  const previousHtmlOverflow = document.documentElement.dataset[HTML_PREVIOUS_OVERFLOW_KEY];

  document.body.style.overflow = previousBodyOverflow ?? '';
  document.documentElement.style.overflow = previousHtmlOverflow ?? '';

  delete document.body.dataset[BODY_PREVIOUS_OVERFLOW_KEY];
  delete document.documentElement.dataset[HTML_PREVIOUS_OVERFLOW_KEY];
}

export function acquireScrollLock(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  const currentCount = getLockCount();
  if (currentCount === 0) {
    document.body.dataset[BODY_PREVIOUS_OVERFLOW_KEY] = document.body.style.overflow || '';
    document.documentElement.dataset[HTML_PREVIOUS_OVERFLOW_KEY] = document.documentElement.style.overflow || '';
    applyLock();
  }

  setLockCount(currentCount + 1);

  let released = false;

  return () => {
    if (typeof document === 'undefined' || released) {
      return;
    }

    released = true;
    const count = getLockCount();
    const nextCount = Math.max(0, count - 1);

    if (nextCount === 0) {
      restoreOverflow();
      setLockCount(0);
      return;
    }

    setLockCount(nextCount);
  };
}

export function healScrollLockIfStale(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const modalStillOpen = document.querySelector('[role="dialog"][aria-modal="true"]');
  if (modalStillOpen) {
    return;
  }

  const hasCapturedState = Boolean(
    document.body.dataset[BODY_PREVIOUS_OVERFLOW_KEY] ?? document.documentElement.dataset[HTML_PREVIOUS_OVERFLOW_KEY]
  );
  const hasInlineLock = document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden';

  if (getLockCount() === 0 && !hasCapturedState && !hasInlineLock) {
    return;
  }

  restoreOverflow();
  setLockCount(0);
}
