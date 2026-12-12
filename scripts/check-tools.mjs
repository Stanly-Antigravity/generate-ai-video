#!/usr/bin/env node
// Read-only preflight: no browser/model downloads.
import { spawnSync } from 'node:child_process';
import { existsSync, statSync, statfsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { cpus, totalmem, platform, arch } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { locations, speechModels } from './paths.mjs';
const {engine, work} = locations();
const tools = {}, missing = [];
const check = (name, ok, detail) => { tools[name] = {ok, detail}; if (!ok) missing.push({name, why:detail}); };
check('node', Number(process.versions.node.split('.')[0]) >= 20, process.versions.node);
const npm = spawnSync('npm', ['--version'], {shell:process.platform === 'win32', encoding:'utf8', timeout:20000});
check('npm', npm.status === 0, npm.stdout?.trim() || 'npm missing');
const require = createRequire(join(engine, 'package.json'));
let renderer;
try {
  for (const pkg of ['remotion','three','react','@remotion/cli','@huggingface/transformers','typescript']) require.resolve(pkg);
  renderer = await import(pathToFileURL(require.resolve('@remotion/renderer')).href);
  check('engine', true, engine);
} catch { check('engine', false, engine); }
if (renderer) {
  try {
    const browserRoot = join(engine,'node_modules','.remotion');
    const executableName = process.platform === 'win32' ? 'chrome-headless-shell.exe' : 'chrome-headless-shell';
    const findBrowser = dir => {
      if (!existsSync(dir)) return null;
      for (const e of readdirSync(dir,{withFileTypes:true})) {
        const p=join(dir,e.name);
        if (e.isFile() && e.name === executableName && statSync(p).size > 0) return p;
        if (e.isDirectory()) {const found=findBrowser(p); if(found) return found;}
      }
      return null;
    };
    const browserExecutable=findBrowser(browserRoot);
    if (!browserExecutable) throw new Error('Render browser missing; complete installation');
    const browser = await renderer.openBrowser('chrome', {browserExecutable, chromeMode:'headless-shell', chromiumOptions:{gl:'angle'}});
    await browser.close({silent:true});
    check('browser', true, 'Render browser launch passed');
  } catch(e) { check('browser', false, e.message); }
  try {
    const binary = renderer.RenderInternals.getExecutablePath({type:'ffmpeg', indent:false, logLevel:'error', binariesDirectory:null});
    const r = spawnSync(binary, ['-version'], {encoding:'utf8', timeout:20000});
    check('ffmpeg', r.status === 0, 'Bundled FFmpeg');
  } catch(e) { check('ffmpeg', false, e.message); }
}
for (const model of speechModels) {
  const files = ['config.json','generation_config.json','preprocessor_config.json','tokenizer.json','tokenizer_config.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx'];
  const ok = files.every(file => { const p = join(engine,'whisper',model,file); return existsSync(p) && statSync(p).size > 0; });
  check(model.includes('.en_') ? 'speechEnglish' : 'speechMultilingual', ok, model);
}
let freeGB = null;
try { const s = statfsSync(existsSync(engine) ? engine : process.cwd()); freeGB = Math.round(s.bavail*s.bsize/1e8)/10; } catch {}
check('disk', freeGB === null || freeGB >= 3, (freeGB ?? 'unknown') + ' GB free; 3 GB required');
console.log(JSON.stringify({ok:missing.length === 0, tools, missing, machine:{os:platform(),arch:arch(),cpus:cpus().length,ram_gb:Math.round(totalmem()/1e9),free_disk_gb:freeGB,work,engine}},null,2));
process.exitCode = missing.length ? 1 : 0;
