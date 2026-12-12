#!/usr/bin/env node
// Complete setup, including both speech models, before video work starts.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { join, relative, sep, resolve } from 'node:path';
import { extension, locations, speechModels } from './paths.mjs';
const args = process.argv.slice(2), step = args[0] ?? 'all';
const { work, engine } = locations(args);
const source = join(extension, 'engine');
function run(command, commandArgs) {
  const shell = process.platform === 'win32' && command !== process.execPath;
  if (shell) {
    if (commandArgs.some(a => /["%\r\n&|<>^]/.test(a))) throw new Error('Unsupported shell character in argument');
    commandArgs = commandArgs.map(a => '"' + a + '"');
  }
  const r = spawnSync(command, commandArgs, {cwd: engine, stdio: 'inherit', shell});
  if (r.status !== 0) throw new Error(command + ' failed: ' + (r.error?.message ?? r.status));
}
const steps = {
  folders() {
    mkdirSync(engine, {recursive:true});
    mkdirSync(join(work, 'videos'), {recursive:true});
    if (resolve(source) !== resolve(engine)) {
      const excluded = ['node_modules', 'whisper', 'out', '.voice-profiles', '.setup-ready.json'];
      cpSync(source, engine, {recursive:true, force:false, errorOnExist:false,
        filter(src) {
          const rel = relative(source, src);
          if (excluded.some(k => rel === k || rel.startsWith(k + sep))) return false;
          return !existsSync(join(engine, rel)) || statSync(src).isDirectory();
        }
      });
    }
    const version = JSON.parse(readFileSync(join(extension, 'gemini-extension.json'), 'utf8')).version;
    writeFileSync(join(engine, '.plugin-version'), version + '\n');
  },
  npm() { run('npm', ['ci', '--no-audit', '--no-fund']); },
  browser() { run('npx', ['--no-install', 'remotion', 'browser', 'ensure']); },
  speech() {
    run(process.execPath, ['--input-type=module', '-e', `
      import { pipeline, env } from '@huggingface/transformers';
      env.cacheDir = 'whisper';
      for (const model of ${JSON.stringify(speechModels)}) {
        console.error('Preparing ' + model);
        const asr = await pipeline('automatic-speech-recognition', model, {dtype:'q8'});
        try {
          const out = await asr(new Float32Array(16000), {return_timestamps:'word', ...(model.includes('.en_') ? {} : {language:'fa', task:'transcribe'})});
          if (typeof out?.text !== 'string') throw new Error('Speech self-test failed');
        } finally { await asr.dispose(); }
      }
    `]);
  },
  verify() {
    run(process.execPath, [join(extension, 'scripts/check-tools.mjs'), '--engine', engine, '--work', work]);
    writeFileSync(join(engine, '.setup-ready.json'), JSON.stringify({version:1, checkedAt:new Date().toISOString(), speechModels}, null, 2));
  }
};
try {
  if (Number(process.versions.node.split('.')[0]) < 20) throw new Error('Node.js 20+ required. Use install-local-skill.ps1 on Windows.');
  const sequence = step === 'all' ? Object.keys(steps) : [step];
  if (sequence.some(s => !steps[s])) throw new Error('Usage: init-workspace.mjs [all|folders|npm|browser|speech|verify] [--engine path] [--work path]');
  if (sequence.some(s => s !== 'verify')) rmSync(join(engine, '.setup-ready.json'), {force:true});
  for (const name of sequence) {
    if (name !== 'folders' && !existsSync(join(engine, 'package.json'))) throw new Error('Run folders first');
    steps[name]();
    console.log(JSON.stringify({step:name, ok:true, engine}));
  }
} catch(e) { console.error(JSON.stringify({step, ok:false, detail:e.message})); process.exitCode = 1; }
