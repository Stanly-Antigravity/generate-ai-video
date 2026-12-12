import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const installer=fileURLToPath(new URL('./init-workspace.mjs',import.meta.url));
test('workspace initialization preserves user scenes and profiles on repeat installs',()=>{
  const work=mkdtempSync(join(tmpdir(),'clips setup '));
  const engine=join(work,'.engine');
  const run=()=>spawnSync(process.execPath,[installer,'folders','--work',work],{encoding:'utf8'});
  try {
    const first=run();assert.equal(first.status,0,first.stderr);
    assert.ok(existsSync(join(engine,'scripts/voice.mjs')));
    assert.ok(!existsSync(join(engine,'node_modules')));
    assert.ok(!existsSync(join(engine,'whisper')));
    assert.ok(!existsSync(join(engine,'.voice-profiles')));
    mkdirSync(join(engine,'.voice-profiles'),{recursive:true});
    writeFileSync(join(engine,'.voice-profiles','my-channel.json'),'private profile');
    writeFileSync(join(engine,'src','Root.tsx'),'my registrations');
    writeFileSync(join(engine,'.setup-ready.json'),'stale success');
    const second=run();assert.equal(second.status,0,second.stderr);
    assert.equal(readFileSync(join(engine,'src','Root.tsx'),'utf8'),'my registrations');
    assert.equal(readFileSync(join(engine,'.voice-profiles','my-channel.json'),'utf8'),'private profile');
    assert.ok(!existsSync(join(engine,'.setup-ready.json')));
  } finally {rmSync(work,{recursive:true,force:true});}
});
