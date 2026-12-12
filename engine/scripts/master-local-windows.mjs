import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const child = require('node:child_process');
const engineFfmpeg = new URL('../node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe', import.meta.url);
const { fileURLToPath } = require('node:url');
const source = readFileSync(new URL('./master.mjs', import.meta.url), 'utf8').replace(/import \{([^}]+)\} from "(node:[^"]+)";/g, (_, names, module) => `const {${names}} = require("${module}");`);
const localRequire = name => name === 'node:child_process' ? {
  ...child,
  execFileSync: (command, args, options) => command === 'npx' && args[0] === 'remotion' && args[1] === 'ffmpeg'
    ? child.execFileSync(fileURLToPath(engineFfmpeg), args.slice(2), options)
    : child.execFileSync(command, args, options),
} : require(name);
vm.runInNewContext(source, { require: localRequire, process, console, Buffer, Float32Array, Float64Array });
