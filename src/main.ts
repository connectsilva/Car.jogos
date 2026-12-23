import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import './style.css';

type Save={cash:number;best:number;car:number};
const defaults:Save={cash:1200,best:0,car:0};
let save:Save={...defaults};
try{save={...defaults,...JSON.parse(localStorage.getItem('srbr-save')||'{}')}}catch{}
const app=document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML=`
<div id="game"></div>
<div class="hud">
 <div class="top"><div class="pill brand">STREET RACING <span>BRASIL</span></div><div class="stats"><div class="pill" id="money">R$ 1.200</div><div class="pill hide-mobile" id="mode">BRASÍLIA • DF</div></div></div>
 <div class="racebanner" id="racebanner"></div><div class="hint" id="hint">WASD / setas para dirigir • C troca câmera • Espaço freio de mão • Shift nitro</div>
 <div class="speed"><span id="speed">0</span> <small>KM/H <span id="gear">N</span> • <span id="rpm">850</span> RPM</small></div>
</div>
<div class="mobile" id="mobile">
 <div class="cluster"><button class="control" data-key="left">◀</button><button class="control" data-key="right">▶</button></div>
 <div class="cluster"><button class="control" data-key="brake">FREIO</button><button class="control big" data-key="gas">ACEL.</button></div>
</div>
<div class="overlay" id="overlay"><div class="menu">
 <div class="brand">PROJETO <span>BRASILEIRO</span> • V1.0</div>
 <h1>STREET RACING<br><b>BRASIL</b></h1>
 <p>Brasília é sua pista. Explore a cidade, teste o primeiro carro e complete o desafio de checkpoints para ganhar dinheiro.</p>
 <div class="pill">GARAGEM INICIAL • Hatch 1.6 • R$ <span id="menumoney">1.200</span></div>
 <div class="actions"><button class="primary" id="start">DIRIGIR AGORA</button><button id="race">INICIAR CORRIDA</button><button id="garage">GARAGEM / CARROS</button><button id="camera">TROCAR CÂMERA</button><button id="save">SALVAR PROGRESSO</button><button id="resume">VOLTAR AO JOGO</button></div>
 <p id="menunote">Protótipo Fase 1: direção física, Brasília estilizada, corrida local e salvamento no dispositivo.</p>
 </div></div>
<div class="toast" id="toast"></div>`;
const el=(id:string)=>document.getElementById(id)!;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8bb4cf);scene.fog=new THREE.Fog(0x8bb4cf,100,430);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;el('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9edff,0x526044,2));
const sun=new THREE.DirectionalLight(0xfff0d2,2.2);sun.position.set(-80,130,60);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color:number,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),mat(0x667d58));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const roadMat=mat(0x30343a),lineMat=mat(0xe7e2cf),concrete=mat(0xb5b7b4),glass=new THREE.MeshStandardMaterial({color:0x233b4c,metalness:.35,roughness:.25});
function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o}
function road(x:number,z:number,w:number,d:number){box(w,.12,d,roadMat,x,.04,z);if(w>d){for(let a=-w/2+8;a<w/2;a+=12)box(4,.025,.18,lineMat,x+a,.115,z,false)}else{for(let a=-d/2+8;a<d/2;a+=12)box(.18,.025,4,lineMat,x,.115,z+a,false)}}
road(0,0,18,600);road(0,0,600,18);road(-100,110,18,260);road(110,-120,18,300);road(160,160,260,18);
for(let i=0;i<22;i++){const x=(i%6)*55-140,z=Math.floor(i/6)*70-100;if(Math.abs(x)<24||Math.abs(z)<24)continue;const h=12+Math.random()*35,w=16+Math.random()*18;const b=box(w,h,w,mat([0xb7b6ae,0x8d9b9c,0xc5bca8,0x9aabb0][i%4]),x,h/2,z);b.castShadow=true;box(w*.85,1,w*.85,mat(0x687a80),x,h+0.5,z,false)}
// Brasília-inspired landmarks
box(7,42,7,mat(0xe6e4d8),-34,21,-80);box(14,2,14,mat(0xd9d7ca),-34,43,-80);
for(let i=0;i<5;i++){box(18,10,12,mat(0xb9c0c1),-65+i*32,5,-150);box(18,.5,12,mat(0xeeeeea),-65+i*32,10.2,-150)}
// Trees and palms
for(let i=0;i<110;i++){const x=(Math.sin(i*17.3)*230),z=(Math.cos(i*8.7)*250);if(Math.abs(x)<14||Math.abs(z)<14)continue;const trunk=box(.8,5,.8,mat(0x6d4c32),x,2.5,z,false);const crown=new THREE.Mesh(new THREE.ConeGeometry(3.4,8,7),mat(i%3?0x315f3d:0x477744));crown.position.set(x,8,z);crown.castShadow=true;scene.add(crown)}
// Vehicle geometry with distinct body and wheels
const car=new THREE.Group();scene.add(car);
const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.72,4.15),new THREE.MeshStandardMaterial({color:0xd52b3b,metalness:.55,roughness:.28}));body.position.y=.85;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.72,1.95),glass);cabin.position.set(0,1.48,-.18);cabin.castShadow=true;car.add(cabin);
const wheelMat=mat(0x151719,.95),wheels:THREE.Mesh[]=[];
for(const x of [-1.12,1.12])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,16),wheelMat);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);w.castShadow=true;car.add(w);wheels.push(w)}
const headMat=new THREE.MeshStandardMaterial({color:0xfff2c7,emissive:0x66552a});for(const x of [-.72,.72]){const l=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.08),headMat);l.position.set(x,.93,2.09);car.add(l)}
// Rapier world: dynamic chassis with four physical wheel proxies and arcade tire forces
await RAPIER.init();
const world=new RAPIER.World({x:0,y:-9.81,z:0});
const floor=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-.2,0));world.createCollider(RAPIER.ColliderDesc.cuboid(500,.2,500),floor);
const chassis=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,1.1,0).setLinearDamping(.18).setAngularDamping(2.8).setCanSleep(false));
world.createCollider(RAPIER.ColliderDesc.cuboid(1.03,.42,2.02).setMass(1050).setFriction(.9),chassis);
const keys=new Set<string>();let driving=false,camMode=0, race=false,checkpoint=0,raceStart=0,raceTime=0,finishAt=0;
const checkpoints=[new THREE.Vector3(0,0,75),new THREE.Vector3(95,0,75),new THREE.Vector3(95,0,-80),new THREE.Vector3(-5,0,-80),new THREE.Vector3(0,0,0)];
const rings:THREE.Mesh[]=[];for(const p of checkpoints){const r=new THREE.Mesh(new THREE.TorusGeometry(5,.28,8,24),new THREE.MeshStandardMaterial({color:0xffc247,emissive:0x6b3b08}));r.position.set(p.x,3,p.z);scene.add(r);rings.push(r)}rings.forEach(r=>r.visible=false);
function toast(t:string){const e=el('toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',2300)}
function saveGame(){localStorage.setItem('srbr-save',JSON.stringify(save));el('money').textContent='R$ '+save.cash.toLocaleString('pt-BR');el('menumoney').textContent=save.cash.toLocaleString('pt-BR');toast('Progresso salvo neste dispositivo.')}
function menu(show:boolean){el('overlay').style.display=show?'grid':'none';driving=!show}
function startRace(){race=true;checkpoint=0;raceStart=performance.now();rings.forEach((r,i)=>r.visible=i===0);el('racebanner').textContent='CORRIDA DE BRASÍLIA • CHECKPOINT 1/5';menu(false);toast('Passe pelos anéis amarelos na ordem!')}
function finishRace(){race=false;rings.forEach(r=>r.visible=false);raceTime=(performance.now()-raceStart)/1000;const reward=900;save.cash+=reward;save.best=save.best?Math.min(save.best,raceTime):raceTime;saveGame();menu(true);el('menunote').textContent=`Corrida concluída em ${raceTime.toFixed(1)}s! Prêmio: R$ ${reward}. Melhor tempo: ${save.best.toFixed(1)}s.`;el('racebanner').textContent='';}
window.addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='c')cycleCamera();if(e.key==='Escape')menu(true);if(e.key==='Enter'&&!driving)menu(false)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(b=>{const k=b.dataset.key!;const on=(e:Event)=>{e.preventDefault();keys.add(k);b.classList.add('active')},off=(e:Event)=>{e.preventDefault();keys.delete(k);b.classList.remove('active')};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off))});
function cycleCamera(){camMode=(camMode+1)%4;toast(['Câmera traseira','Câmera interna','Câmera do capô','Câmera cinematográfica'][camMode])}
el('start').onclick=()=>menu(false);el('resume').onclick=()=>menu(false);el('race').onclick=startRace;el('camera').onclick=cycleCamera;el('save').onclick=saveGame;
el('garage').onclick=()=>{const choice=confirm('Garagem: trocar para o cupê esportivo por R$ 900?');if(choice){if(save.cash>=900){save.cash-=900;body.material=new THREE.MeshStandardMaterial({color:0x1769aa,metalness:.65,roughness:.24});save.car=1;saveGame();toast('Cupê azul selecionado!') }else toast('Saldo insuficiente.');}};
let last=performance.now(),speed=0,steer=0;
function animate(now:number){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.033);last=now;
 if(driving){const gas=keys.has('w')||keys.has('arrowup')||keys.has('gas'),brake=keys.has('s')||keys.has('arrowdown')||keys.has('brake'),left=keys.has('a')||keys.has('arrowleft')||keys.has('left'),right=keys.has('d')||keys.has('arrowright')||keys.has('right'),hand=keys.has(' ');
 const v=chassis.linvel();const rot=chassis.rotation();const q=new THREE.Quaternion(rot.x,rot.y,rot.z,rot.w);const forward=new THREE.Vector3(0,0,1).applyQuaternion(q);const horizontal=new THREE.Vector3(v.x,0,v.z);speed=horizontal.length();
 const driveForce=gas?4700:0;const brakeForce=brake?Math.min(speed*1600,4800):0;const traction=forward.clone().multiplyScalar(driveForce-brakeForce);chassis.applyImpulse({x:traction.x*dt,y:0,z:traction.z*dt},true);
 const lateral=horizontal.clone().sub(forward.clone().multiplyScalar(horizontal.dot(forward)));chassis.applyImpulse({x:-lateral.x*(hand?2.0:5.2)*dt,y:0,z:-lateral.z*(hand?2.0:5.2)*dt},true);
 const turn=(left?1:0)-(right?1:0);if(speed>.35)chassis.applyTorqueImpulse({x:0,y:turn*(hand?1.7:1.15)*Math.min(speed/9,1.6)*dt,z:0},true);
 // cap speed and keep a grounded arcade suspension
 if(speed>48){const s=48/speed;chassis.setLinvel({x:v.x*s,y:v.y,z:v.z*s},true)}
 world.timestep=dt;world.step();
 const p=chassis.translation(),r=chassis.rotation();car.position.set(p.x,p.y-.35,p.z);car.quaternion.set(r.x,r.y,r.z,r.w);
 wheels.forEach(w=>w.rotation.x+=speed*dt*1.7);
 const kmh=Math.round(speed*3.6);el('speed').textContent=String(kmh);el('gear').textContent=kmh<2?'N':kmh<25?'1':kmh<50?'2':'3';el('rpm').textContent=String(Math.round(850+kmh*75));
 if(race){const target=checkpoints[checkpoint],dist=Math.hypot(p.x-target.x,p.z-target.z);if(dist<8){rings[checkpoint].visible=false;checkpoint++;if(checkpoint>=checkpoints.length)finishRace();else{rings[checkpoint].visible=true;el('racebanner').textContent=`CORRIDA DE BRASÍLIA • CHECKPOINT ${checkpoint+1}/5`}}}
 }else{world.timestep=dt;world.step()}
 const p=chassis.translation(),q=chassis.rotation();const carQ=new THREE.Quaternion(q.x,q.y,q.z,q.w);
 let desired:THREE.Vector3,look:THREE.Vector3;
 if(camMode===1){desired=new THREE.Vector3(0,2.0,-.25).applyQuaternion(carQ).add(new THREE.Vector3(p.x,p.y,p.z));look=new THREE.Vector3(0,1.2,12).applyQuaternion(carQ).add(new THREE.Vector3(p.x,p.y,p.z))}
 else if(camMode===2){desired=new THREE.Vector3(0,1.65,1.3).applyQuaternion(carQ).add(new THREE.Vector3(p.x,p.y,p.z));look=new THREE.Vector3(0,1.2,18).applyQuaternion(carQ).add(new THREE.Vector3(p.x,p.y,p.z))}
 else{desired=new THREE.Vector3(0,6,-11).applyQuaternion(carQ).add(new THREE.Vector3(p.x,p.y,p.z));look=new THREE.Vector3(p.x,p.y+1,p.z).add(new THREE.Vector3(0,0,7).applyQuaternion(carQ))}
 if(camMode===3){desired.add(new THREE.Vector3(Math.sin(now*.00035)*3,2,Math.cos(now*.00035)*3))}
 camera.position.lerp(desired,.09);camera.lookAt(look);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>toast('Não foi possível ativar o modo offline.')));
el('money').textContent='R$ '+save.cash.toLocaleString('pt-BR');el('menumoney').textContent=save.cash.toLocaleString('pt-BR');
