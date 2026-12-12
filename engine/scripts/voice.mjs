#!/usr/bin/env node
// Google Gemini TTS, using Node's built-in fetch. API keys stay in the environment.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
export const voices = [
  {name:'Charon', gender:'male', character:'آموزشی و روایت‌گر'},
  {name:'Puck', gender:'male', character:'پرانرژی و صمیمی'},
  {name:'Fenrir', gender:'male', character:'هیجان‌انگیز'},
  {name:'Orus', gender:'male', character:'محکم و جدی'},
  {name:'Iapetus', gender:'male', character:'واضح و شفاف'},
  {name:'Algieba', gender:'male', character:'نرم و روان'},
  {name:'Kore', gender:'female', character:'محکم و جدی'},
  {name:'Aoede', gender:'female', character:'آزاد و صمیمی'},
  {name:'Leda', gender:'female', character:'جوان و شاداب'},
  {name:'Zephyr', gender:'female', character:'روشن و سرزنده'},
  {name:'Achernar', gender:'female', character:'آرام و ملایم'},
  {name:'Gacrux', gender:'female', character:'پخته و روایت‌گر'},
];
export function recommend(id, gender) {
  if (!['male','female'].includes(gender)) throw new Error('Choose --gender male or female');
  return voices.filter(v => v.gender === gender).map(v => ({...v, rank:createHash('sha256').update(id + ':' + v.name).digest('hex')})).sort((a,b)=>a.rank.localeCompare(b.rank)).slice(0,3).map(({rank,...v})=>v);
}
export function validateProfile(p) {
  if (p.version !== 1 || !['manual','google'].includes(p.mode)) throw new Error('Invalid voice profile mode');
  if (!p.language || !/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(p.language)) throw new Error('Invalid voice language');
  if (p.mode === 'google') {
    if (!voices.some(v => v.name === p.voice && v.gender === p.gender)) throw new Error('Voice and gender do not match the catalogue');
    if (!/^[a-z0-9.-]+$/.test(p.model)) throw new Error('Invalid Google model ID');
    if (!p.style?.trim() || p.style.length > 1000) throw new Error('Style must contain 1–1000 characters');
  }
  return p;
}
export function buildRequest(profile, text) {
  validateProfile(profile);
  if (profile.mode !== 'google') throw new Error('Manual mode selected: provide an audio file');
  if (!text?.trim() || text.length > 12000) throw new Error('Narration must contain 1–12000 characters');
  return {contents:[{parts:[{text:'Read only the narration below in ' + profile.language + '. Delivery: ' + profile.style + '. Keep the same narrator identity and delivery throughout. Do not read these directions.\n\nNarration:\n' + text}]}], generationConfig:{responseModalities:['AUDIO'], speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:profile.voice}}}}};
}
export function pcmToWav(pcm, sampleRate = 24000) {
  if (!pcm.length || pcm.length % 2) throw new Error('Invalid PCM16 audio');
  const h = Buffer.alloc(44);
  h.write('RIFF'); h.writeUInt32LE(36+pcm.length,4); h.write('WAVEfmt ',8);
  h.writeUInt32LE(16,16); h.writeUInt16LE(1,20); h.writeUInt16LE(1,22);
  h.writeUInt32LE(sampleRate,24); h.writeUInt32LE(sampleRate*2,28); h.writeUInt16LE(2,32); h.writeUInt16LE(16,34);
  h.write('data',36); h.writeUInt32LE(pcm.length,40);
  return Buffer.concat([h,pcm]);
}
export async function synthesize(profile, text, {apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY, fetcher = fetch} = {}) {
  const body = buildRequest(profile,text);
  if (!apiKey) throw new Error('Set GEMINI_API_KEY locally. No API key is stored in the profile.');
  let response;
  try {
    response = await fetcher('https://generativelanguage.googleapis.com/v1beta/models/' + profile.model + ':generateContent', {method:'POST', headers:{'content-type':'application/json','x-goog-api-key':apiKey}, body:JSON.stringify(body), signal:AbortSignal.timeout(120000)});
  } catch { throw new Error('Google TTS connection failed or timed out. Profile unchanged; retry explicitly or provide your own audio.'); }
  if (!response.ok) {
    const help = {400:'Model or voice request rejected',401:'API key rejected',403:'Account, region or API access denied',404:'Configured model unavailable; select a supported TTS model',429:'Free quota or rate limit reached; retry later or provide your own audio'};
    throw new Error('Google TTS HTTP ' + response.status + ': ' + (help[response.status] ?? 'Service unavailable') + '. No fallback voice was used.');
  }
  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const audio = parts.flatMap(p => p.inlineData ? [p.inlineData] : []);
  if (!audio.length) throw new Error('Google returned no audio; output was not written');
  let rate;
  const chunks = audio.map(a => {
    const m = /^audio\/L16;\s*codec=pcm;\s*rate=(\d+)$/i.exec(a.mimeType ?? '') ?? /^audio\/L16;\s*rate=(\d+)$/i.exec(a.mimeType ?? '');
    if (!m || (rate && rate !== Number(m[1]))) throw new Error('Unsupported or inconsistent audio format: ' + a.mimeType);
    rate = Number(m[1]);
    if (![16000,22050,24000,44100,48000].includes(rate) || !/^[A-Za-z0-9+/]+={0,2}$/.test(a.data ?? '')) throw new Error('Invalid audio payload');
    return Buffer.from(a.data,'base64');
  });
  return pcmToWav(Buffer.concat(chunks),rate);
}
export function saveAudio(file, audio) {
  mkdirSync(dirname(file),{recursive:true});
  // Exclusive create: never silently replace a finished narration or race another writer.
  writeFileSync(file,audio,{flag:'wx'});
}
function saveProfile(file,p) {
  validateProfile(p); mkdirSync(dirname(file),{recursive:true});
  const tmp = file + '.' + randomUUID() + '.tmp';
  try { writeFileSync(tmp,JSON.stringify(p,null,2)+'\n',{flag:'wx'}); renameSync(tmp,file); }
  finally { rmSync(tmp,{force:true}); }
}
export async function main(args = process.argv.slice(2)) {
  const command = args[0];
  const allowed = new Set(['--profile','--mode','--gender','--voice','--style','--lang','--model','--text-file','--out','--replace']);
  const opts = {};
  for(let i=1;i<args.length;i++) {
    const a=args[i]; if (!allowed.has(a)) throw new Error('Unknown option: '+a);
    if (a === '--replace') {opts[a]=true; continue;}
    if (!args[i+1] || args[i+1].startsWith('--')) throw new Error('Missing value for '+a);
    opts[a]=args[++i];
  }
  const id = opts['--profile'] ?? 'default';
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)) throw new Error('Use a simple profile ID (letters, digits, dash or underscore)');
  const engine = resolve(dirname(fileURLToPath(import.meta.url)),'..');
  const file = join(engine,'.voice-profiles',id+'.json');
  const current = existsSync(file) ? validateProfile(JSON.parse(readFileSync(file,'utf8'))) : null;
  if (command === 'recommend') { console.log(JSON.stringify(recommend(id,opts['--gender']),null,2)); return; }
  if (command === 'show') { console.log(JSON.stringify(current,null,2)); return; }
  if (command === 'configure') {
    if (current && !opts['--replace']) throw new Error('Profile already exists. Change only on user request with --replace.');
    const mode = opts['--mode'];
    const p = {version:1, mode, language:opts['--lang'] ?? current?.language ?? 'fa'};
    if (mode === 'google') Object.assign(p,{gender:opts['--gender'],voice:opts['--voice'],style:opts['--style'] ?? 'Warm, conversational, clear native pronunciation, moderate pace; no exaggerated acting.',model:opts['--model'] ?? current?.model ?? 'gemini-2.5-flash-preview-tts'});
    saveProfile(file,p); console.log(JSON.stringify(p,null,2)); return;
  }
  if (command === 'generate' || command === 'preview') {
    if (!current) throw new Error('Choose a narration mode and configure the voice profile first');
    const out = opts['--out'];
    if (!out || !out.toLowerCase().endsWith('.wav')) throw new Error('Choose --out path.wav');
    if (existsSync(out)) throw new Error('Audio already exists; choose a new output path');
    let p = current;
    if (command === 'preview' && opts['--voice']) p = validateProfile({...current,voice:opts['--voice']});
    if (command === 'generate' && ['--voice','--style','--gender','--model','--mode','--lang'].some(k => opts[k])) throw new Error('Generation uses the saved profile. Configure changes explicitly.');
    if (!opts['--text-file']) throw new Error('Provide --text-file with the approved script');
    const text = readFileSync(opts['--text-file'],'utf8');
    const audio = await synthesize(p,text);
    saveAudio(out,audio);
    writeFileSync(out+'.json',JSON.stringify({profile:id,...p,preview:command==='preview',scriptSha256:createHash('sha256').update(text).digest('hex'),createdAt:new Date().toISOString()},null,2),{flag:'wx'});
    console.log(JSON.stringify({ok:true,output:resolve(out),voice:p.voice,profile:id})); return;
  }
  throw new Error('Usage: npm run voice -- <recommend|configure|show|preview|generate> [--profile channel] [options]');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e=>{console.error(e.message);process.exitCode=1;});
