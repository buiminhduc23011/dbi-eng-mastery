import test from 'node:test';
import assert from 'node:assert/strict';
import { isPlainKey, canUsePracticeShortcut } from '../src/lib/keyboard.ts';

const key = (overrides = {}) => ({ key: '1', defaultPrevented: false, repeat: false, isComposing: false, keyCode: 49, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...overrides });

test('plain shortcuts accept a single unmodified key', () => {
  assert.equal(isPlainKey(key()), true);
});

test('shortcuts ignore IME, held keys, handled events and browser modifiers', () => {
  for (const flag of ['defaultPrevented', 'repeat', 'isComposing', 'ctrlKey', 'metaKey', 'altKey', 'shiftKey']) {
    assert.equal(isPlainKey(key({ [flag]: true })), false, flag);
  }
  assert.equal(isPlainKey(key({ keyCode: 229 })), false);
});

test('practice shortcuts stay scoped and preserve native controls', () => {
  const previous = globalThis.HTMLElement;
  // Small DOM boundary stub: each selector is matched against a known ancestor type.
  class Element {
    constructor(kind = 'div') { this.kind = kind; }
    closest(selector) { return selector.split(', ').some(s => s === this.kind) ? this : null; }
  }
  globalThis.HTMLElement = Element;
  try {
    const target = new Element();
    const scope = { contains: node => node === target };
    assert.equal(canUsePracticeShortcut(key({ target }), scope), true);
    assert.equal(canUsePracticeShortcut(key({ target }), null), false);
    assert.equal(canUsePracticeShortcut(key({ target: new Element() }), scope), false);
    assert.equal(canUsePracticeShortcut(key({ target: null }), scope), false);
    for (const kind of ['input', 'textarea', 'select', '[contenteditable]:not([contenteditable="false"])', '[role="dialog"]', 'dialog']) {
      target.kind = kind;
      assert.equal(canUsePracticeShortcut(key({ target }), scope), false, kind);
    }
    for (const kind of ['button', 'a', 'summary', '[role="button"]']) {
      target.kind = kind;
      assert.equal(canUsePracticeShortcut(key({ target, key: 'Enter' }), scope), false, kind);
      assert.equal(canUsePracticeShortcut(key({ target, key: ' ' }), scope), false, kind);
      assert.equal(canUsePracticeShortcut(key({ target, key: '2' }), scope), true, kind);
    }
  } finally {
    if (previous === undefined) delete globalThis.HTMLElement;
    else globalThis.HTMLElement = previous;
  }
});
