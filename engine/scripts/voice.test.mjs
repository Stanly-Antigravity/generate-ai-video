import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildRequest, recommend, synthesize, pcmToWav, saveAudio } from './voice.mjs';
const p={version:1,mode:'google',language:'fa',gender:'female',voice:'Kore',style:'Calm Persian narration',model:'gemini-2.5-flash-preview-tts'};
test('saved identity survives multiple scripts and recommendations are stable',()=>{
  assert.deepEqual(recommend('channel-one','female'),recommend('channel-one','female'));
  const choices=new Set(Array.from({length:20},(_,i)=>recommend('channel-'+i,'female')[0].name));
  assert.ok(choices.size>1);
  assert.ok(recommend('channel-one','male').every(v=>v.gender==='male'));
  for(const script of ['متن اول','متن دوم']) assert.equal(buildRequest(p,script).generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,'Kore');
  assert.throws(()=>buildRequest({...p,mode:'manual'},'hello'),/Manual mode/);
  assert.throws(()=>buildRequest({...p,gender:'male'},'hello'),/gender/);
});
test('REST response is a valid WAV and request uses the saved voice',async()=>{
  let calls=0;
  const wav=await synthesize(p,'متن نمونه',{apiKey:'test-only',fetcher:async(url,options)=>{
    calls++; assert.ok(url.endsWith(p.model+':generateContent'));
    assert.equal(options.headers['x-goog-api-key'],'test-only');
    assert.equal(JSON.parse(options.body).generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,'Kore');
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{inlineData:{mimeType:'audio/L16;codec=pcm;rate=24000',data:Buffer.alloc(4800).toString('base64')}}]}}]})};
  }});
  assert.equal(calls,1); assert.equal(wav.toString('ascii',0,4),'RIFF'); assert.equal(wav.readUInt32LE(24),24000); assert.equal(wav.readUInt32LE(40),4800);
});
test('quota and authentication failures do not retry or use another voice',async()=>{
  for(const status of [400,401,403,404,429,500]) {
    let calls=0;
    await assert.rejects(synthesize(p,'hello',{apiKey:'test-only',fetcher:async()=>{calls++; return {ok:false,status};}}),/Google TTS HTTP/);
    assert.equal(calls,1); assert.equal(p.voice,'Kore');
  }
  await assert.rejects(synthesize(p,'hello',{apiKey:''}),/GEMINI_API_KEY/);
  await assert.rejects(synthesize(p,'hello',{apiKey:'test-only',fetcher:async()=>({ok:true,json:async()=>({candidates:[]})})}),/no audio/);
});
test('audio writes never overwrite existing narration',()=>{
  const dir=mkdtempSync(join(tmpdir(),'voice-test-'));
  try {const out=join(dir,'voice.wav');const first=pcmToWav(Buffer.alloc(20));saveAudio(out,first);assert.throws(()=>saveAudio(out,Buffer.alloc(10)),/EEXIST/);assert.deepEqual(readFileSync(out),first);}
  finally {rmSync(dir,{recursive:true,force:true});}
});
