import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { atmosphere } from './atmosphere.js';
import { createCity } from './city.js';
import { shrines } from './shrines.js';
import { homes } from './homes.js';
import { groves } from './groves.js';
import { createPrecinct } from './precinct.js';
import { createLife } from './life.js';
import { heights } from './flight.js';
import { film } from './finish.js';
import femaleModelUrl from '../art/mh/high-poly.obj?url';
import femaleTextureUrl from '../art/mh/young_lightskinned_female_diffuse3.png?url';

const $=id=>document.getElementById(id);
const canvas=$('world');
const renderer=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.12,9700);

// Reuse the original Tenochtitlan world: textured houses, canals, bridges,
// markets, chinampas, temples, vegetation, water reflections and inhabitants.
const updateAtmosphere=atmosphere(scene,renderer);
const ground=heights();
const city=createCity(scene,ground.add);
shrines(scene,city,ground.add);
const updateHomes=homes(scene,city.houses,ground.add,city);
const wind=groves(scene,city);
const temple=createPrecinct(scene,ground.add);
const life=createLife(scene,city);
const view=film(renderer,scene,camera);

const avatar=new THREE.Group();
scene.add(avatar);
avatar.position.set(9,1.6,12);
const fallback=new THREE.Group();
avatar.add(fallback);
const skin=new THREE.MeshStandardMaterial({color:0x986a4c,roughness:.88});
const hair=new THREE.MeshStandardMaterial({color:0x211813,roughness:1});
const cotton=new THREE.MeshStandardMaterial({color:0xe5d4b2,roughness:1});
const red=new THREE.MeshStandardMaterial({color:0x873d2e,roughness:1});
const woven=new THREE.MeshStandardMaterial({color:0x76513b,roughness:1});
function ell(parent,x,y,z,sx,sy,sz,material){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),material);
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cyl(parent,rt,rb,h,material,x,y,z){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,18),material);
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
// A detailed fallback remains visible while the CC0 MakeHuman character loads.
cyl(fallback,.28,.35,.72,cotton,0,1.05,0);
cyl(fallback,.49,.34,.8,red,0,.43,0);
ell(fallback,0,1.85,0,.22,.28,.2,skin);
ell(fallback,0,2.04,-.035,.23,.16,.22,hair);
for(const s of [-1,1]){
 const arm=new THREE.Group();arm.position.set(s*.31,1.35,0);fallback.add(arm);
 cyl(arm,.075,.105,.57,skin,0,-.28,0);
 const leg=new THREE.Group();leg.position.set(s*.18,.1,0);fallback.add(leg);
 cyl(leg,.09,.12,.55,skin,0,-.26,0);
 ell(leg,0,-.55,.09,.11,.06,.2,skin);
 const braid=cyl(fallback,.045,.035,.7,hair,s*.18,1.47,-.18);braid.rotation.x=-.12;
}
cyl(fallback,.24,.2,.42,woven,0,1.38,-.3);

// Replace the primitive stand-in with the repository's detailed female
// MakeHuman mesh and its supplied diffuse texture. OBJ assets are CC0.
const loader=new OBJLoader();
const textureLoader=new THREE.TextureLoader();
const femaleTexture=textureLoader.load(femaleTextureUrl);
femaleTexture.colorSpace=THREE.SRGBColorSpace;
femaleTexture.anisotropy=8;
loader.load(femaleModelUrl,object=>{
 const bounds=new THREE.Box3().setFromObject(object);
 const size=bounds.getSize(new THREE.Vector3());
 const center=bounds.getCenter(new THREE.Vector3());
 object.position.sub(center);
 const scale=2.0/Math.max(size.y,1);
 object.scale.setScalar(scale);
 object.rotation.x=0;
 object.traverse(node=>{
  if(!node.isMesh)return;
  node.material=new THREE.MeshStandardMaterial({map:femaleTexture,color:0xffffff,roughness:.86});
  node.castShadow=true;node.receiveShadow=true;
 });
 fallback.visible=false;
 avatar.add(object);
},undefined,error=>console.warn('Female character model could not be loaded; using the built-in character.',error));

const keys=new Set();
let yaw=0,pitch=-.12,locked=false,walk=0,elapsed=0;
const start=$('start'),cross=$('crosshair');
function enter(){start.hidden=true;canvas.requestPointerLock?.();}
$('enter').addEventListener('click',enter);
canvas.addEventListener('click',()=>{if(start.hidden&&!locked)canvas.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;cross.style.opacity=locked?'1':'0';});
document.addEventListener('mousemove',e=>{
 if(!locked)return;
 yaw-=e.movementX*.0022;
 pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0018,-.55,.48);
});
document.addEventListener('keydown',e=>{
 keys.add(e.code);
 if(['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
});
document.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>keys.clear());
const clock=new THREE.Clock();
const forward=new THREE.Vector3(),right=new THREE.Vector3(),desired=new THREE.Vector3();
function update(dt){
 const f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
 const s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
 const moving=!!(f||s),running=keys.has('ShiftLeft')||keys.has('ShiftRight');
 const speed=running?8.2:4.1;
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 desired.copy(forward).multiplyScalar(f).addScaledVector(right,s);
 if(desired.lengthSq()>0){
  desired.normalize().multiplyScalar(speed*dt);
  avatar.position.add(desired);
  walk+=dt*(running?11:7);
 }else walk+=dt*1.2;
 // The city uses a raised island/causeway datum; keep the walker at street level.
 avatar.position.y=1.6+ (moving?Math.abs(Math.sin(walk*2))*.035:0);
 avatar.rotation.y=yaw+Math.PI;
 fallback.rotation.z=moving?Math.sin(walk)*.035:0;
 const distance=6.1,side=Math.sin(yaw)*distance,back=Math.cos(yaw)*distance;
 camera.position.set(avatar.position.x+side,avatar.position.y+3.05,avatar.position.z+back);
 camera.lookAt(avatar.position.x,avatar.position.y+1.45+pitch*2.1,avatar.position.z);
}
function frame(){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,clock.getDelta());elapsed+=dt;
 update(dt);
 city.update(avatar.position);
 updateAtmosphere(elapsed,camera);
 wind(elapsed,camera.position);
 updateHomes(elapsed,camera.position);
 life(elapsed,camera.position,avatar.position,camera);
 temple(elapsed,camera.position);
 view.render(0);
}
requestAnimationFrame(frame);
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
});
