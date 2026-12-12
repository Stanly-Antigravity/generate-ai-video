import { homedir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const extension = fileURLToPath(new URL('../', import.meta.url));
export function locations(args = process.argv.slice(2)) {
  const option = name => {
    const i = args.indexOf(name);
    if (i < 0) return undefined;
    if (!args[i+1] || args[i+1].startsWith('--')) throw new Error('Missing value for ' + name);
    return resolve(args[i+1]);
  };
  const work = option('--work') ?? join(homedir(), 'amirho3einai-clips');
  return { work, engine: option('--engine') ?? join(work, '.engine') };
}
export const speechModels = ['onnx-community/whisper-small.en_timestamped', 'onnx-community/whisper-small_timestamped'];
