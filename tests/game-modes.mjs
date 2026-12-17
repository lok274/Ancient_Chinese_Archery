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
  const result = await build({stdin:{contents:entry,resolveDir:root,loader:'tsx'},bundle:true,write:false,platform:'node',format:'esm',jsx:'transform',plugins:[{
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
        `export class ArcheryScene { constructor(...args) { globalThis.fakeScene = {impact:args[3], calls:[]}; this.windState = {speed:0,directionAngle:0}; this.checkHKBoardClick = ()=>false; return new Proxy(this,{get:(target,key)=>key in target?target[key]:(...args)=>globalThis.fakeScene.calls.push([key,...args])}); } }`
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
assert.equal(props('ArcheryCanvas').canShoot,false);
assert.equal(props('ArcheryCanvas').inputEnabled,false);
props('GameModeSelector').onSelect('learning'); renderApp();
assert(props('StageGateModal').isOpen);
assert.equal(props('ArcheryCanvas').canShoot,false);
props('StageGateModal').onRecordAttempt('Q-30M-1',false); renderApp();
assert.equal(props('ArcheryCanvas').canShoot,false);
props('StageGateModal').onRecordAttempt('Q-30M-1',true); renderApp();
assert.equal(props('ArcheryCanvas').canShoot,false);
props('StageGateModal').onClose(); renderApp();
assert.equal(props('ArcheryCanvas').inputEnabled,true);
assert.equal(props('ArcheryCanvas').canShoot,false);
props('ArcheryCanvas').onLockedDrawAttempt(); renderApp();
assert(props('StageGateModal').isOpen);
props('StageGateModal').onRecordAttempt('Q-30M-3',true); renderApp();
assert(props('ArcheryCanvas').canShoot);
props('StageGateModal').onClose(); renderApp();
assert(props('ArcheryCanvas').inputEnabled);
const savedProgress = store.get('archery.gate.v2');
props('BottomControlDock').onSelectRank(app.MARTIAL_RANKS[1]); renderApp();
assert(props('StageGateModal').isOpen);
assert.equal(props('ArcheryCanvas').canShoot,false);
props('StageGateModal').onClose(); renderApp();
props('TopRitualBar').onChangeMode(); renderApp();
assert.equal(find(tree,'GameModeSelector'),null);
assert(props('TopRitualBar').modeChangeDisabled);
app.resetHooks(); freshWindow({'archery.gate.v2':savedProgress}); renderApp();
props('GameModeSelector').onSelect('practice'); renderApp();
props('BottomControlDock').onSelectRank(app.MARTIAL_RANKS[1]); renderApp();
assert(props('ArcheryCanvas').canShoot && props('ArcheryCanvas').inputEnabled);
assert.equal(props('StageGateModal').gate.state,'read');
const shot = {score:0,ringName:'脫靶',distanceFromCenter:1,flightTime:1,flightDistance:50,hitPosition:{x:1,y:1.6,z:-49.85},windSpeed:0,windDirectionAngle:0};
for (let arrow=1; arrow<=6; arrow++) {
  props('ArcheryCanvas').setGameState('flight'); renderApp();
  assert(props('TopRitualBar').modeChangeDisabled);
  props('TopRitualBar').onChangeMode(); renderApp();
  assert.equal(find(tree,'GameModeSelector'),null);
  props('ArcheryCanvas').setGameState('impact');
  props('ArcheryCanvas').onShotCompleted(shot); renderApp();
  assert.equal(props('TopRitualBar').shotScores.length,arrow);
  props('TopRitualBar').onChangeMode(); renderApp();
  assert.equal(find(tree,'GameModeSelector'),null);
  props('ArcheryCanvas').onNextArrowRequest(); renderApp();
}
assert.equal(props('ExamSummaryModal').shotResults.length,6);
assert.deepEqual(props('ExamSummaryModal').shotResults.map(r=>r.arrowIndex),[1,2,3,4,5,6]);
assert.equal(props('ExamSummaryModal').gameMode,'practice');
props('ExamSummaryModal').onChangeMode(); renderApp();
props('GameModeSelector').onSelect('practice'); renderApp();
assert.equal(props('ExamSummaryModal').shotResults.length,6);
props('ExamSummaryModal').onChangeMode(); renderApp();
props('GameModeSelector').onSelect('learning'); renderApp();
assert.equal(props('TopRitualBar').shotScores.length,0);
assert(props('StageGateModal').isOpen);
assert.equal(props('ArcheryCanvas').canShoot,false);
assert.equal(props('BottomControlDock').isStageGatePassed(app.MARTIAL_RANKS[0].id),true);
app.resetHooks(); freshWindow({'archery.gate.v2':savedProgress}); renderApp();
props('GameModeSelector').onSelect('learning'); renderApp();
assert(props('ArcheryCanvas').canShoot);
assert.equal(props('StageGateModal').isOpen,false);
// A valid imported certificate with all answers must not unlock the local stage.
app.resetHooks();
const payload={v:2,stageId:'rank_wusheng',gateCertificate:{stageId:'rank_wusheng',passedAt:1,questionsSolved:['Q-30M-1','Q-30M-3']},shots:{count:0,avgScore:0,bestScore:0,avgDrift:0},quizAttempts:{},telemetrySummary:{rankId:'rank_wusheng',bowId:'bow_tang',totalScore:0,avgScore:0,bullseyes:0,avgWindSpeed:0,annotatedSourceCount:0}};
freshWindow({},'#relay='+Buffer.from(JSON.stringify(payload)).toString('base64url')); renderApp();
assert(props('RelayHandoffModal').partnerPayload, 'Relay fixture must be accepted as a valid certificate');
props('GameModeSelector').onSelect('learning'); renderApp();
assert.equal(props('ArcheryCanvas').canShoot,false);
assert.equal(props('StageGateModal').gate.state,'read');
app.resetHooks(); freshWindow();
window.localStorage.setItem=()=>{throw Error('storage unavailable');};
renderApp(); props('GameModeSelector').onSelect('learning'); renderApp();
assert(props('StageGateModal').storageWarning);
props('StageGateModal').onRecordAttempt('Q-30M-1',true); renderApp();
props('StageGateModal').onRecordAttempt('Q-30M-3',true); renderApp();
assert(props('ArcheryCanvas').canShoot);
app.resetHooks();

const canvas=await bundle(`export {ArcheryCanvas} from './src/components/ArcheryCanvas.tsx'; export {render,resetHooks} from 'react'; export {MARTIAL_RANKS,BOW_PRESETS} from './src/types/archery.ts';`,true);
function testCanvas(canShoot,inputEnabled) {
  freshWindow(); let state='idle', locked=0, draws=0;
  const p={currentBow:canvas.BOW_PRESETS[0],currentRank:canvas.MARTIAL_RANKS[0],cameraMode:'first_person',gameState:state,remainingArrows:6,timeOfDayProgress:0,thumbAngleDeg:14,
    canShoot,inputEnabled,setGameState:value=>state=value,onShotCompleted(){},onDrawStateChange:()=>draws++,onNextArrowRequest(){},onLockedDrawAttempt:()=>locked++};
  let view;
  const render=()=>{p.gameState=state; view=canvas.render(()=>canvas.ArcheryCanvas(p));};
  render();
  const send=name=>{window.dispatchEvent(new Event(name));render();};
  const key=(code,type='keydown')=>{const e=new Event(type,{cancelable:true});Object.defineProperty(e,'code',{value:code});window.dispatchEvent(e);render();};
  const touchTarget={setPointerCapture(){},releasePointerCapture(){},hasPointerCapture(){return true;}};
  return {p,send,key,render,event:(name,extra={})=>{view.props[name]({button:0,pointerType:'touch',pointerId:1,isPrimary:true,clientX:200,clientY:200,preventDefault(){},currentTarget:touchTarget,...extra});render();},pointer:(pointerType='mouse')=>{view.props.onPointerDown({button:0,pointerType,pointerId:1,clientX:200,clientY:200,preventDefault(){},currentTarget:{setPointerCapture(){}}});render();},state:()=>state,locked:()=>locked,draws:()=>draws,releases:()=>fakeScene.calls.filter(c=>c[0]==='releaseArrow').length};
}
let c=testCanvas(true,false);
c.send('ui_trigger_draw'); c.key('Space'); c.pointer(); c.pointer('touch'); c.send('ui_trigger_fire');
assert.equal(c.state(),'idle'); assert.equal(c.draws(),0); assert.equal(c.releases(),0);
canvas.resetHooks(); c=testCanvas(false,true);
c.send('ui_trigger_draw'); c.key('Space'); c.pointer(); c.pointer('touch'); c.send('ui_trigger_fire');
assert.equal(c.state(),'idle'); assert.equal(c.draws(),0); assert.equal(c.releases(),0); assert(c.locked()>=3);
c.p.canShoot=true;c.render();c.send('ui_trigger_draw');assert.equal(c.state(),'aiming');
c.p.inputEnabled=false;c.render();c.send('ui_trigger_fire');assert.equal(c.releases(),0);
c.p.inputEnabled=true;c.render();c.send('ui_trigger_fire');assert.equal(c.state(),'flight');assert.equal(c.releases(),1);
c.send('ui_trigger_fire');assert.equal(c.releases(),1);
let latestImpact=0;c.p.onShotCompleted=()=>latestImpact++;c.render();fakeScene.impact({score:0});assert.equal(latestImpact,1);
canvas.resetHooks(); c=testCanvas(true,true);c.key('Space');assert.equal(c.state(),'aiming');c.key('Space','keyup');assert.equal(c.releases(),0);
canvas.resetHooks();
assert.equal(app.canShootInMode(null,true),false);
assert.equal(app.canShootInMode('learning',false),false);
assert.equal(app.canShootInMode('practice',false),true);
assert.equal(app.canChangeGameMode(null,'idle'),true);
for (const mode of ['learning','practice']) {
  for (const state of ['idle','drawing','aiming','released','flight','impact']) assert.equal(app.canChangeGameMode(mode,state),false);
  assert.equal(app.canChangeGameMode(mode,'round_end'),true);
}
canvas.resetHooks(); c=testCanvas(true,true);
c.event('onPointerDown'); assert.equal(c.state(),'aiming','First touch should draw the bow');
c.event('onPointerUp'); assert.equal(c.releases(),0,'First tap must not fire');
c.event('onPointerDown'); c.event('onPointerMove',{clientX:230}); c.event('onPointerUp',{clientX:230});
assert.equal(c.releases(),0,'Dragging must aim without firing');
c.event('onPointerDown'); c.event('onPointerMove',{clientX:230}); c.event('onPointerMove',{clientX:200}); c.event('onPointerUp');
assert.equal(c.releases(),0,'Returning to the start of a drag must not turn it into a tap');
c.event('onPointerDown'); c.event('onPointerCancel'); c.event('onPointerUp');
assert.equal(c.releases(),0,'Cancelled touch must not fire');
c.event('onPointerDown'); c.event('onLostPointerCapture'); c.event('onPointerUp');
assert.equal(c.releases(),0,'Losing pointer capture must not fire');
c.event('onPointerDown',{pointerId:2,isPrimary:false});c.event('onPointerUp',{pointerId:2,isPrimary:false});
assert.equal(c.releases(),0,'Secondary touch must not fire');
c.event('onPointerDown');c.event('onPointerDown',{pointerId:2,isPrimary:false});c.event('onPointerUp',{pointerId:2,isPrimary:false});c.event('onPointerUp');
assert.equal(c.releases(),0,'A two-finger gesture must cancel the fire tap');
c.event('onPointerDown');c.event('onPointerUp');assert.equal(c.releases(),1,'Second tap fires once');
c.event('onPointerDown');c.event('onPointerUp');assert.equal(c.releases(),1,'Flight taps cannot fire again');
canvas.resetHooks();c=testCanvas(true,true);c.send('ui_trigger_draw');c.event('onPointerDown');c.event('onPointerUp');assert.equal(c.releases(),1,'Button draw can finish with a touch tap');
const savedPerformance=globalThis.performance;let inputClock=10000;
globalThis.performance={now:()=>inputClock};
canvas.resetHooks();c=testCanvas(true,true);c.event('onPointerDown',{pointerType:'mouse'});inputClock+=200;c.event('onPointerUp',{pointerType:'mouse'});assert.equal(c.releases(),1,'Mouse hold/release remains supported');
canvas.resetHooks();c=testCanvas(true,true);c.event('onPointerDown');c.event('onPointerUp');c.event('onPointerDown');inputClock+=600;c.event('onPointerUp');assert.equal(c.releases(),0,'A held touch is not a fire tap');
globalThis.performance=savedPerformance;
canvas.resetHooks();c=testCanvas(true,true);c.event('onPointerDown');c.event('onPointerUp');c.event('onPointerDown');c.p.inputEnabled=false;c.render();c.event('onPointerUp');assert.equal(c.releases(),0,'Opening an overlay invalidates an in-progress tap');
for(const enabled of [false,true]) {
 canvas.resetHooks();c=testCanvas(false,enabled);c.event('onPointerDown');c.event('onPointerUp');assert.equal(c.releases(),0);assert.equal(c.state(),'idle');
}
console.log('Game modes and touch passed: quiz locks, mode transitions, six arrows, relay/storage, button/mouse/Space, tap-draw/tap-fire, drag/cancel/multitouch and duplicate-fire prevention.');
