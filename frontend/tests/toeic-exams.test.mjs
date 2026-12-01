import { test } from 'node:test';
import assert from 'node:assert/strict';
import { practiceExams } from '../src/data/toeic-exams.ts';

test('reading sets have distinct questions, valid choices and explanations', () => {
  assert.equal(practiceExams.length, 10);
  const prompts = new Set();
  for (const exam of practiceExams) {
    assert.equal(exam.questions.length, 10);
    for (const q of exam.questions) {
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.answer >= 0 && q.answer < q.options.length);
      assert.ok(q.explain && q.vi);
      assert.ok(!prompts.has(q.prompt));
      prompts.add(q.prompt);
    }
  }
});
