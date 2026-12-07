import { runCode } from './runner/index.js';

const SUPPORTED = ['javascript', 'python', 'java', 'cpp'];
const normalize = (s) => String(s ?? '').replace(/\r/g, '').trim();
const clip = (s, n = 2000) => String(s ?? '').slice(0, n);

async function runCase(code, language, input, expectedOutput) {
  const r = await runCode({ language, code, input: input || '' });

  let status;
  if (r.compileFailed) status = 'Compilation Error';
  else if (r.timedOut) status = 'Time Limit Exceeded';
  else if (r.exitCode !== 0) status = 'Runtime Error';
  else if (normalize(r.stdout) === normalize(expectedOutput)) status = 'Accepted';
  else status = 'Wrong Answer';

  return {
    passed: status === 'Accepted',
    status,
    expected: expectedOutput,
    actual: clip(r.stdout),
    stderr: clip(r.stderr),
    compileOutput: clip(r.compileOutput),
    time: r.timeMs,
  };
}

export async function evaluate(code, question) {
  if (!SUPPORTED.includes(question.language)) throw new Error('Unsupported programming language.');
  if (!Array.isArray(question.testCases) || !question.testCases.length) {
    throw new Error('This challenge has no test cases configured.');
  }

  const results = [];
  for (const tc of question.testCases) {
    results.push(await runCase(code, question.language, tc.input, tc.expectedOutput));
  }
  return results;
}   