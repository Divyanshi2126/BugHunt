import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runProcess } from './processUtil.js';

// Exit code 97 is our own marker meaning "the compile step failed".
const LANGS = {
  javascript: {
    image: 'node:20-alpine', file: 'main.js', memory: '128m', timeoutMs: 5000,
    cmd: 'node /code/main.js',
  },
  python: {
    image: 'python:3.12-alpine', file: 'main.py', memory: '128m', timeoutMs: 5000,
    cmd: 'python /code/main.py',
  },
  java: {
    image: 'eclipse-temurin:21-jdk-alpine', file: 'Main.java', memory: '384m', timeoutMs: 12000,
    cmd: 'cp /code/Main.java /tmp/Main.java; cd /tmp; javac Main.java || exit 97; java -Xmx64m Main',
  },
  cpp: {
    image: 'gcc:13', file: 'main.cpp', memory: '256m', timeoutMs: 12000,
    cmd: 'g++ /code/main.cpp -o /tmp/prog || exit 97; /tmp/prog',
  },
};

export async function runDocker({ language, code, input }) {
  const cfg = LANGS[language];
  if (!cfg) throw new Error('Unsupported programming language.');

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'bughunt-'));
  const name = `bughunt-${crypto.randomBytes(6).toString('hex')}`;
  const started = Date.now();

  try {
    await fs.chmod(dir, 0o755); // the container user ("nobody") must be able to read it
    await fs.writeFile(path.join(dir, cfg.file), code, { mode: 0o644 });

    const args = [
      'run', '--rm', '-i', '--name', name,
      '--network', 'none',                 // no internet
      '--memory', cfg.memory, '--memory-swap', cfg.memory,
      '--cpus', '0.5',
      '--pids-limit', '64',                // stops fork bombs
      '--read-only',                       // read-only filesystem...
      '--tmpfs', '/tmp:rw,exec,nosuid,size=64m,mode=1777', // ...except a small temp area
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--user', '65534:65534',             // not root
      '-v', `${dir}:/code:ro`,             // code mounted read-only
      '-w', '/tmp',
      cfg.image, 'sh', '-c', cfg.cmd,
    ];

    const result = await runProcess('docker', args, {
      input,
      timeoutMs: cfg.timeoutMs,
      onTimeout: () => { runProcess('docker', ['kill', name], { timeoutMs: 5000 }); },
    });

    if (result.spawnError) {
      throw new Error('Docker is not installed or not on PATH. Install Docker Desktop, or set RUNNER_MODE=local for development.');
    }
    if (/Cannot connect to the Docker daemon|error during connect|failed to connect to the docker API/i.test(result.stderr)) {
      throw new Error('Docker is not running. Start Docker Desktop and try again.');
    }

    const compileFailed = result.exitCode === 97;
    return {
      compileFailed,
      compileOutput: compileFailed ? result.stderr : '',
      stdout: compileFailed ? '' : result.stdout,
      stderr: compileFailed ? '' : result.stderr,
      exitCode: result.exitCode,
      timedOut: result.timedOut,
      timeMs: Date.now() - started,
    };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}