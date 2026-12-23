import {readFileSync} from 'node:fs';
const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const parts = read('index.html').split('/*GAME*/');
if(parts.length !== 2) throw Error('Expected one script placeholder');
const script = read('game.js');
if(/<\/script/i.test(script)) throw Error('Unexpected script terminator');
process.stdout.write(parts.join(script).trim());
