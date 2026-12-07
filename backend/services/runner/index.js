import { runLocal } from './localRunner.js';
import { runDocker } from './dockerRunner.js';

export async function runCode(options) {
  const mode = (process.env.RUNNER_MODE || 'docker').toLowerCase();

  if (mode === 'docker') return runDocker(options);

  if (mode === 'local') {
    if (process.env.ALLOW_UNSAFE_LOCAL_RUNNER !== 'true') {
      throw new Error('Local runner is disabled. Set ALLOW_UNSAFE_LOCAL_RUNNER=true in backend/.env (development only).');
    }
    return runLocal(options);
  }

  throw new Error(`Unknown RUNNER_MODE "${mode}". Use "docker" or "local".`);
}