import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
process.on('uncaughtException', error => { console.error(error.message); console.error(error.stack?.split('\n').filter(line=>!line.includes('data:text/')).join('\n')); process.exit(1); });
const require = createRequire(new URL('../package.json', import.meta.url));
const { build } = require('esbuild');
const root = new URL('../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const reactMock = `
let slots = [], cursor = 0, effects = [], changed = false;
const same = (a,b) => a && b && a.length === b.length && a.every((v,i) => Object.is(v,b[i]));
export function useState(initial) {
  const i = cursor++;
  if (!slots[i]) slots[i] = {value: typeof initial === 'function' ? initial() : initial};
  return [slots[i].value, update => { const next = typeof update === 'function' ? update(slots[i].value) : update; if (!Object.is(next, slots[i].value)) { slots[i].value = next; changed = true; } }];
}
export function useRef(value) { const i = cursor++; return slots[i] ||= {current:value}; }
export function useCallback(fn,deps) { const i = cursor++; if (!slots[i] || !same(slots[i].deps,deps)) slots[i] = {fn,deps}; return slots[i].fn; }
export function useEffect(fn,deps) { const i = cursor++; if (!slots[i] || !same(slots[i].deps,deps)) effects.push(() => { slots[i]?.cleanup?.(); slots[i] = {deps,cleanup:fn()}; }); }
export function createElement(type,props,...children) { if (props?.ref && type === 'div') props.ref.current ||= {clientWidth:1024,clientHeight:768}; return {type,props:{...props,children}}; }
export function resetHooks() { for (const slot of slots) slot?.cleanup?.(); slots = []; }
export function render(fn) { let tree; for (let count=0; count<30; count++) { cursor=0; effects=[]; changed=false; tree=fn(); for (const effect of effects) effect(); if (!changed) return tree; } throw Error('Render loop'); }
export default {createElement};
`;
const componentNames = ['ArcheryCanvas','TopRitualBar','AimReticleHUD','BottomControlDock','ShotScoreBanner','ExamSummaryModal','ArcheryGuideModal','BullseyeCalligraphyEffect','MaterialEvolutionLab','MechanicsOverlay','RelayHandoffModal','HKHeritagePanel','StageGateModal','GameModeSelector'];
async function bundle(entry, canvas = false) {
  const result = await build({stdin:{contents:entry,resolveDir:root,loader:'tsx'},bundle:true,write:false,platform:'node',format:'esm',jsx:'transform',define:{'import.meta.env.VITE_HISTORICAL_NOTES_API':JSON.stringify(process.argv.some(x=>x.startsWith('--api'))?'/api/historical-notes':'')},plugins:[{
    name:'controlled-boundaries', setup(builder) {
      builder.onResolve({filter:/^react$/},()=>({path:'react',namespace:'fake'}));
      builder.onResolve({filter:/^react\/jsx-runtime$/},()=>({path:'jsx',namespace:'fake'}));
      builder.onResolve({filter:/ArcheryAudio$/},()=>({path:'audio',namespace:'fake'}));
      if (canvas) {
        builder.onResolve({filter:/ArcheryScene$/},()=>({path:'scene',namespace:'fake'}));
        builder.onResolve({filter:/BallisticsEngine$/},()=>({path:'physics',namespace:'fake'}));
      } else builder.onResolve({filter:/components\//},()=>({path:'components',namespace:'fake'}));
      builder.onLoad({filter:/.*/,namespace:'fake'}, ({path})=>({loader:'js',contents:
        path === 'react' ? reactMock :
        path === 'jsx' ? `import {createElement} from 'react'; export const jsx=(type,props)=>createElement(type,props,props?.children); export const jsxs=jsx;` :
        path === 'components' ? componentNames.map(n=>`export const ${n} = '${n}';`).join('\n') :
        path === 'audio' ? `export const archeryAudio = new Proxy({}, {get:()=>()=>{}});` :
        path === 'physics' ? `export const BallisticsEngine = {getOptimalThumbAngleDeg:()=>14};` :
        `export class ArcheryScene { constructor(...args) { globalThis.fakeScene = {impact:args[3], calls:[]}; this.windState = {speed:0,directionAngle:0}; return new Proxy(this,{get:(target,key)=>key in target?target[key]:(...args)=>globalThis.fakeScene.calls.push([key,...args])}); } }`
      }));
    }
  }]});
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}
const app = await bundle(`export {default as App} from './src/App.tsx'; export {render,resetHooks} from 'react'; export {MARTIAL_RANKS} from './src/types/archery.ts'; export {canShootInMode,isShotInProgress,canChangeGameMode} from './src/state/gameMode.ts';`);
let store = new Map();
function freshWindow(saved = {}, hash = '') {
  store = new Map(Object.entries(saved));
  globalThis.window = Object.assign(new EventTarget(), {
    localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)},
    location:{hash,pathname:'/',search:''}, history:{replaceState(){}},
    setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},
  });
  globalThis.requestAnimationFrame = ()=>1;
  globalThis.cancelAnimationFrame = ()=>{};
  globalThis.HTMLElement = class {};
}
function find(tree, name) {
  if (!tree || typeof tree !== 'object') return null;
  if (tree.type === name) return tree.props;
  for (const child of tree.props?.children?.flat(Infinity) || []) { const result=find(child,name); if (result) return result; }
  return null;
}
let tree;
const renderApp = ()=>tree=app.render(()=>app.App());
const props = name=>{ const found=find(tree,name); assert(found, `${name} missing`); return found; };
freshWindow(); renderApp();
props('GameModeSelector').onSelect('practice'); renderApp();
let calls = 0;
const configured=process.argv.some(x=>x.startsWith('--api'));
globalThis.fetch = async (url) => {
 calls++;assert.equal(url,'/api/historical-notes');
 if(process.argv.includes('--api-error'))throw Error('offline');
 if(process.argv.includes('--api-success'))return {ok:true,headers:{get:()=> 'application/json'},json:async()=>({success:true,note:{id:'server-note',headline:'服務史話'}})};
 return {ok:false,headers:{get:()=> 'text/html'}};
};
props('ArcheryCanvas').setGameState('impact');
props('ArcheryCanvas').onShotCompleted({score:9,ringName:'9環',distanceFromCenter:.1,flightTime:.5,flightDistance:30,hitPosition:{x:0,y:1.6,z:-30},windSpeed:0,windDirectionAngle:0});
await new Promise(resolve=>setImmediate(resolve));
renderApp();
props('ShotScoreBanner').onOpenHistoricalNotes(); renderApp();
assert.equal(props('ArcheryGuideModal').historicalNotes.length,1,'命中後仍須提供史話');
assert.equal(calls,configured?1:0,'只有明確設定後端的部署才可連線');
assert.equal(props('ShotScoreBanner').isFetchingNote,false);
if(process.argv.includes('--api-success'))assert.equal(props('ArcheryGuideModal').historicalNotes[0].id,'server-note');
else assert(props('ArcheryGuideModal').historicalNotes[0].id.startsWith('static-note-'));
props('ArcheryGuideModal').onRequestNewNote();
await new Promise(resolve=>setImmediate(resolve));renderApp();
assert.equal(props('ArcheryGuideModal').historicalNotes.length,2);
assert.equal(calls,configured?2:0);
console.log('PASS: real App history hit/reload path',configured?process.argv[2]:'static zero-network');
