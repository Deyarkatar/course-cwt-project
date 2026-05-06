import { acquireScrollLock, healScrollLockIfStale } from '../lib/client/scroll-lock';

type MockDocument = {
  body: {
    style: { overflow: string };
    dataset: Record<string, string | undefined>;
  };
  documentElement: {
    style: { overflow: string };
    dataset: Record<string, string | undefined>;
  };
  querySelector: (selector: string) => unknown;
};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createMockDocument(): MockDocument {
  return {
    body: {
      style: { overflow: 'auto' },
      dataset: {}
    },
    documentElement: {
      style: { overflow: 'scroll' },
      dataset: {}
    },
    querySelector: () => null
  };
}

function withMockDocument<T>(fn: (mock: MockDocument) => T): T {
  const originalDocument = (globalThis as { document?: unknown }).document;
  const mock = createMockDocument();
  (globalThis as { document?: unknown }).document = mock as unknown as Document;

  try {
    return fn(mock);
  } finally {
    (globalThis as { document?: unknown }).document = originalDocument;
  }
}

withMockDocument((mock) => {
  const releaseA = acquireScrollLock();
  assert(mock.body.style.overflow === 'hidden', 'First lock should set body overflow hidden.');
  assert(mock.documentElement.style.overflow === 'hidden', 'First lock should set html overflow hidden.');
  assert(mock.body.dataset.cwtScrollLockCount === '1', 'Lock count should start at 1.');
  assert(mock.body.dataset.cwtBodyOverflowBeforeLock === 'auto', 'Body previous overflow should be captured.');
  assert(mock.documentElement.dataset.cwtHtmlOverflowBeforeLock === 'scroll', 'HTML previous overflow should be captured.');

  const releaseB = acquireScrollLock();
  assert(String(mock.body.dataset.cwtScrollLockCount) === '2', 'Second lock should increment count to 2.');

  releaseA();
  assert(mock.body.dataset.cwtScrollLockCount === '1', 'Releasing one lock should decrement count to 1.');
  assert(mock.body.style.overflow === 'hidden', 'Overflow should remain hidden while a lock remains.');

  releaseA();
  assert(mock.body.dataset.cwtScrollLockCount === '1', 'Release function should be idempotent.');

  releaseB();
  assert(mock.body.dataset.cwtScrollLockCount === undefined, 'Releasing final lock should clear counter.');
  assert(String(mock.body.style.overflow) === 'auto', 'Body overflow should be restored after final release.');
  assert(String(mock.documentElement.style.overflow) === 'scroll', 'HTML overflow should be restored after final release.');
  assert(mock.body.dataset.cwtBodyOverflowBeforeLock === undefined, 'Captured body overflow should be cleared.');
  assert(mock.documentElement.dataset.cwtHtmlOverflowBeforeLock === undefined, 'Captured html overflow should be cleared.');
});
console.log('ok - scrollLock.nestedCountingAndRestore');

withMockDocument((mock) => {
  mock.body.style.overflow = 'hidden';
  mock.documentElement.style.overflow = 'hidden';
  mock.body.dataset.cwtScrollLockCount = undefined;
  mock.body.dataset.cwtBodyOverflowBeforeLock = 'auto';
  mock.documentElement.dataset.cwtHtmlOverflowBeforeLock = 'visible';

  healScrollLockIfStale();
  assert(mock.body.style.overflow === 'auto', 'Stale lock healing should restore body overflow.');
  assert(mock.documentElement.style.overflow === 'visible', 'Stale lock healing should restore html overflow.');
});
console.log('ok - scrollLock.healStaleLockWhenNoModal');

withMockDocument((mock) => {
  mock.body.style.overflow = 'hidden';
  mock.documentElement.style.overflow = 'hidden';
  mock.body.dataset.cwtScrollLockCount = '1';
  mock.body.dataset.cwtBodyOverflowBeforeLock = 'auto';
  mock.documentElement.dataset.cwtHtmlOverflowBeforeLock = 'visible';

  healScrollLockIfStale();
  assert(mock.body.style.overflow === 'auto', 'Stale positive lock healing should restore body overflow.');
  assert(mock.documentElement.style.overflow === 'visible', 'Stale positive lock healing should restore html overflow.');
  assert(mock.body.dataset.cwtScrollLockCount === undefined, 'Stale positive lock healing should clear the counter.');
});
console.log('ok - scrollLock.healStalePositiveLockWhenNoModal');

withMockDocument((mock) => {
  mock.body.style.overflow = 'hidden';
  mock.documentElement.style.overflow = 'hidden';
  mock.body.dataset.cwtScrollLockCount = '0';
  mock.body.dataset.cwtBodyOverflowBeforeLock = 'auto';
  mock.documentElement.dataset.cwtHtmlOverflowBeforeLock = 'visible';
  mock.querySelector = () => ({ role: 'dialog' });

  healScrollLockIfStale();
  assert(mock.body.style.overflow === 'hidden', 'Healing should not unlock while a modal still exists.');
  assert(mock.documentElement.style.overflow === 'hidden', 'Healing should not unlock while a modal still exists.');
});
console.log('ok - scrollLock.healSkipsWhenModalPresent');
