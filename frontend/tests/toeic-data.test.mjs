import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extraQuestions, extraDictations } from '../src/data/toeic.ts';

test('TOEIC question bank has valid parts, choices and explanations', () => {
  const parts = new Set();
  const prompts = new Set();
  for (const q of extraQuestions) {
    assert.ok(q.part >= 1 && q.part <= 7, `unknown part in: ${q.prompt}`);
    parts.add(q.part);
    assert.equal(q.options.length, q.part === 2 ? 3 : 4, `wrong choice count: ${q.prompt}`);
    assert.equal(new Set(q.options).size, q.options.length, `duplicate choices: ${q.prompt}`);
    assert.ok(q.answer >= 0 && q.answer < q.options.length, `answer out of range: ${q.prompt}`);
    assert.ok(q.prompt && q.explain && q.vi, `missing text: ${q.prompt}`);
    if (q.part <= 4) assert.ok(q.audio, `missing audio script: ${q.prompt}`);
    if (q.part !== 2) {
      assert.ok(!prompts.has(q.prompt), `duplicate prompt: ${q.prompt}`);
      prompts.add(q.prompt);
    }
  }
  assert.deepEqual([...parts].sort(), [1, 2, 3, 4, 5, 6, 7]);
});

test('TOEIC dictations are complete and distinct', () => {
  const sentences = new Set();
  assert.ok(extraDictations.length >= 30);
  for (const d of extraDictations) {
    assert.ok(d.en && d.vi);
    assert.ok(!sentences.has(d.en), `duplicate dictation: ${d.en}`);
    sentences.add(d.en);
  }
});
