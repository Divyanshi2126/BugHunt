import { spawn } from 'node:child_process';

const MAX_OUTPUT = 64 * 1024; // stop collecting after 64 KB so infinite prints can't eat memory

// Runs a command WITHOUT a shell (so no command injection), with a timeout.
export function runProcess(command, args, { cwd, input = '', timeoutMs = 5000, env, onTimeout } = {}) {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;
    let timer;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ stdout, stderr, timedOut, ...result });
    };

    const child = spawn(command, args, { cwd, env, shell: false, windowsHide: true });

    timer = setTimeout(() => {
      timedOut = true;
      if (onTimeout) onTimeout();
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (d) => { if (stdout.length < MAX_OUTPUT) stdout += d.toString(); });
    child.stderr.on('data', (d) => { if (stderr.length < MAX_OUTPUT) stderr += d.toString(); });
    child.stdin.on('error', () => {}); // ignore "program exited before reading input"
    child.on('error', (err) => finish({ exitCode: null, spawnError: err }));
    child.on('close', (code) => finish({ exitCode: code, spawnError: null }));

    child.stdin.end(input);
  });
}