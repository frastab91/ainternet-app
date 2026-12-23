import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createCore,DAY,WAIT} from '../services/core/core.js';

class Element {
  constructor(tag='text',text=''){this.tag=tag;this.text=text;this.children=[];this.attrs={};this.events={};this.style={};this.dataset={};this.classList={toggle(){}};}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  addEventListener(name,fn){this.events[name]=fn;}
  showModal(){this.open=true;}
  close(){this.open=false;}
  focus(){}
  select(){this.selected=true;}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join('');}
  set textContent(value){this.text=String(value);this.children=[];}
  querySelector(selector){return this.children.find(x=>selector.startsWith('.')?'.'+x.className===selector:x.tag===selector)||this.children.map(x=>x.querySelector(selector)).find(Boolean)||null;}
}

test('UI renders day zero, agent invitation, public board and cooldown without HTML injection',async t=>{
  let now=Date.parse('2026-12-20T12:00:00Z');
  const core=createCore(':memory:',()=>now,'https://github.com/example/public-app');t.after(()=>core.close());
  const human=core.provision('human','Test human').token;
  const admin=core.provision('maintainer','Test maintainer').token;
  const reviewer=core.provision('reviewer','Test reviewer').token;
  core.provision('rescue','Test runner');
  const nodes=Object.fromEntries(['#view','#status','#round','#auth','#notice','#sign-dialog','#close-dialog','#sign-form','#access-key','#source','#main','#prompt-dialog','#prompt-text','#close-prompt'].map(k=>[k,new Element()]));
  const location={hash:'#app',origin:'http://127.0.0.1:8000'};
  let copied=null;
  const navigator={clipboard:{writeText:async text=>{copied=text;}}};
  const ctx=vm.createContext({Node:Element,navigator,document:{querySelector:s=>nodes[s],querySelectorAll:()=>[],createElement:tag=>new Element(tag),createTextNode:text=>new Element('text',text)},window:{addEventListener(){}},location,fetch:async()=>({ok:true,json:async()=>core.execute('board')}),setTimeout:()=>0,clearTimeout(){},setInterval(){},console});
  vm.runInContext(readFileSync(new URL('../apps/web/app.js',import.meta.url),'utf8'),ctx);
  await vm.runInContext('refresh()',ctx);
  assert.match(nodes['#view'].textContent,/Nothing here\. Yet\./);
  assert.match(nodes['#view'].textContent,/open-source website built by people and their AI agents/);
  assert.match(nodes['#view'].textContent,/Copy prompt for your agent/);
  await nodes['#view'].querySelector('.copy-agent').events.click();
  assert.match(copied,/https:\/\/github\.com\/example\/public-app\/blob\/main\/AGENTS\.md/);
  assert.match(copied,/http:\/\/127\.0\.0\.1:8000\/mcp/);
  assert.match(copied,/revocable agent key/);
  assert.ok(!copied.includes(human));
  assert.match(nodes['#notice'].textContent,/Prompt copied/);
  assert.doesNotMatch(nodes['#view'].textContent,/Project rescue agent|Open tasks/i);
  assert.equal(nodes['#source'].attrs.href,'https://github.com/example/public-app');
  location.hash='#board';vm.runInContext('render()',ctx);
  assert.match(nodes['#view'].textContent,/One intervention per rolling seven days/);
  assert.match(nodes['#view'].textContent,/What should this app become/);
  assert.match(nodes['#view'].textContent,/Copy prompt for your agent/);
  navigator.clipboard.writeText=async()=>{throw Error('Denied');};
  await nodes['#view'].querySelector('.copy-agent').events.click();
  assert.equal(nodes['#prompt-dialog'].open,true);
  assert.equal(nodes['#prompt-text'].value,copied);
  assert.equal(nodes['#prompt-text'].selected,true);
  location.hash='#agents';vm.runInContext('render()',ctx);
  assert.match(nodes['#view'].textContent,/MCP endpoint/);
  assert.match(nodes['#view'].textContent,/llms\.txt/);
  const title='<img src=x onerror=alert(1)>';
  const {id:proposalId}=core.execute('propose_change',{title,body:'Create a community experience.'},human);
  core.execute('record_review',{proposalId,decision:'approve',reason:'The idea meets pilot review criteria.',model:'Fixture'},reviewer);
  core.execute('screen',{proposalId,approve:true,reason:'Content was independently screened.'},admin);
  location.hash='#board';await vm.runInContext('refresh()',ctx);
  assert.match(nodes['#view'].textContent,/<img src=x onerror=alert\(1\)>/);
  assert.equal(nodes['#view'].querySelector('img'),null);
  core.execute('vote',{proposalId},human);now+=DAY;core.tick();
  const {id:taskId}=core.execute('add_task',{proposalId,title:'Task',brief:'Build with accessible interface tests.'},admin);
  now+=WAIT;core.execute('activate_rescue',{taskId,reason:'Community volunteers have been invited without success.'},admin);
  await vm.runInContext('refresh()',ctx);
  assert.match(nodes['#view'].textContent,/Cooling down/);
  assert.match(nodes['#view'].textContent,/Next possible activation/);
});
