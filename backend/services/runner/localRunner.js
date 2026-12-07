import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runProcess } from './processUtil.js';

const FILES = { javascript: 'main.js', python: 'main.py', java: 'Main.java', cpp: 'main.cpp' };

function ensureStarted(result, command) {
  if (result.spawnError) {
    throw new Error(`Could not start "${command}". Is it installed and on your PATH?`);
  }
}

export async function runLocal({ language, code, input, timeoutMs = 5000 }) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bughunt-'));
  const file = FILES[language];

  // Minimal environment so submitted code cannot read JWT_SECRET, MONGO_URI, etc.
  const env = Object.fromEntries(
    Object.entries({ PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: dir, TMP: dir })
      .filter(([, v]) => v !== undefined)
  );
  const base = { cwd: dir, env };
  const started = Date.now();

  try {
    await fs.writeFile(path.join(dir, file), code);
    let run;

    if (language === 'javascript') {
      run = await runProcess('node', [file], { ...base, input, timeoutMs });
      ensureStarted(run, 'node');
    } else if (language === 'python') {
      const py = process.platform === 'win32' ? 'python' : 'python3';
      run = await runProcess(py, [file], { ...base, input, timeoutMs });
      ensureStarted(run, py);
    } else if (language === 'java') {
      const compile = await runProcess('javac', [file], { ...base, timeoutMs: 15000 });
      ensureStarted(compile, 'javac');
      if (compile.exitCode !== 0 || compile.timedOut) {
        return { compileFailed: true, compileOutput: compile.stderr || compile.stdout, stdout: '', stderr: '', exitCode: compile.exitCode, timedOut: false, timeMs: Date.now() - started };
      }
      run = await runProcess('java', ['-cp', dir, 'Main'], { ...base, input, timeoutMs });
      ensureStarted(run, 'java');
    } else if (language === 'cpp') {
      const exe = path.join(dir, process.platform === 'win32' ? 'main.exe' : 'main');
      const compile = await runProcess('g++', [file, '-o', exe], { ...base, timeoutMs: 15000 });
      ensureStarted(compile, 'g++');
      if (compile.exitCode !== 0 || compile.timedOut) {
        return { compileFailed: true, compileOutput: compile.stderr || compile.stdout, stdout: '', stderr: '', exitCode: compile.exitCode, timedOut: false, timeMs: Date.now() - started };
      }
      run = await runProcess(exe, [], { ...base, input, timeoutMs });
      ensureStarted(run, 'main');
    } else {
      throw new Error('Unsupported programming language.');
    }

    return { compileFailed: false, compileOutput: '', stdout: run.stdout, stderr: run.stderr, exitCode: run.exitCode, timedOut: run.timedOut, timeMs: Date.now() - started };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}