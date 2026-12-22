import * as THREE from 'three';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91b9b8);
scene.fog=new THREE.Fog(0x91b9b8,42,175);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.08,260);
camera.position.set(0,1.65,8);
const hemi=new THREE.HemisphereLight(0xd8e8e5,0x78644a,2.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0ae,3.1);sun.position.set(-24,34,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;scene.add(sun);
const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const stone=mat(0xb5a184),paleStone=mat(0xd0bd99),adobe=mat(0xb8754e),adobeLight=mat(0xc58a5d),wood=mat(0x59402d),darkWood=mat(0x3b3025),water= new THREE.MeshStandardMaterial({color:0x397d7c,roughness:.28,metalness:.08}),green=mat(0x526b3e),leaf=mat(0x70814a),clay=mat(0x9a563b);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,rt,rb,h,material,x,y,z,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function ground(w,d,x,z,material){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,-.08,z);m.receiveShadow=true;scene.add(m);return m}
ground(180,180,-4,-20,mat(0x9c8a6b));
const waterPlane=new THREE.Mesh(new THREE.PlaneGeometry(180,180),water);waterPlane.rotation.x=-Math.PI/2;waterPlane.position.y=-.14;waterPlane.position.z=-60;scene.add(waterPlane);
// Canal, stone quays and a stepped causeway.
box(scene,13,.18,95,water,0,-.12,-33);
box(scene,2.5,.35,95,paleStone,-7.7,.02,-33);box(scene,2.5,.35,95,paleStone,7.7,.02,-33);
box(scene,3.8,.28,60,stone,0,.04,2);
for(let z=-23;z<29;z+=5){box(scene,3.6,.045,.22,paleStone,0,.205,z)}
// Canal-side houses: flat roofs, plastered walls, timber lintels and shaded doors.
function house(x,z,rot=0,scale=1,variant=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(scale);scene.add(g);const wall=variant%2?adobe:adobeLight;
 box(g,7,2.65,5,wall,0,1.32,0);box(g,7.35,.2,5.35,paleStone,0,2.72,0);
 box(g,1.25,2.1,.12,darkWood,0,1.05,2.57);box(g,1.5,.15,.22,wood,0,2.16,2.65);
 box(g,2.4,.18,.12,wood,-2.15,1.55,2.57);box(g,2.4,.18,.12,wood,2.15,1.55,2.57);
 box(g,2.1,.14,2.3,stone,0,2.84,0);
 for(let i=0;i<3;i++){cylinder(g,.15,.17,.45,clay,-2.5+i*.3,3.02,-1.6,10)}
 // A woven reed awning over the work area.
 box(g,2.6,.12,1.8,mat(0x9b8057),-2.1,2.42,3.3);
 for(let i=0;i<9;i++)box(g,.035,.06,1.85,wood,-3.25+i*.29,2.34,3.3);
}
house(-14,-5,.08,1.05,0);house(14,-13,-.12,1.1,1);house(-15,-29,.1,1.2,1);house(15,-39,-.1,1.15,0);house(-14,17,.05,.95,1);house(14,10,-.1,.92,0);
house(-26,-18,Math.PI/2,.85,0);house(26,-31,-Math.PI/2,.9,1);
// Small market stalls and baskets.
function basket(x,z){const g=new THREE.Group();g.position.set(x,.05,z);scene.add(g);cylinder(g,.42,.34,.48,mat(0x9b7043),0,.24,0,12);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const b=cylinder(g,.018,.018,.48,wood,.36*Math.cos(a),.24,.36*Math.sin(a),6);b.rotation.z=.08}cylinder(g,.44,.44,.05,mat(0x6f5434),0,.49,0,12);for(let i=0;i<5;i++)cylinder(g,.08,.08,.12,[mat(0xb77b3b),mat(0x6e8a43),mat(0xc4a14d)][i%3],-.23+i*.11,.58,.04,8)}
basket(-4,-7);basket(4,-12);basket(10,3);basket(-10,11);
for(let i=0;i<4;i++){box(scene,2.1,.12,1.2,wood,-4+i*2.7,.85,-15);box(scene,1.2,.1,.75,mat(0x9c7145),-4+i*2.7,1.0,-15)}
// Distant stepped temple, built as nested terraces.
const temple=new THREE.Group();temple.position.set(0,0,-72);scene.add(temple);
for(let i=0;i<5;i++){const w=24-i*3.2,d=18-i*2.4,h=1.55;box(temple,w,h,d, i%2?stone:paleStone,0,i*h+.75,0)}
const shrine=box(temple,8,5,7,adobe,0,9.1,-1);box(temple,9,.5,8,paleStone,0,11.8,-1);box(temple,2.1,2.8,2.2,wood,-1.8,13.2,1.4);box(temple,2.1,2.8,2.2,wood,1.8,13.2,1.4);
// Chinampas and maize-like garden beds beyond the houses.
for(let i=0;i<30;i++){const x=(i%6-2.5)*7.5,z=-48-Math.floor(i/6)*9;box(scene,5,.22,4,mat(0x70563b),x,.04,z);for(let j=0;j<5;j++){cylinder(scene,.025,.045,1.2,green,x-1.6+j*.8,.78,z-.3,5);for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.17,.85,5),leaf);f.position.set(x-1.6+j*.8+(k-1)*.18,1.25,z-.3);f.rotation.z=(k-1)*.38;scene.add(f)}}}
// Player: a procedural adult woman, everyday lightweight woven garments, braided hair and carrying basket.
const avatar=new THREE.Group();scene.add(avatar);
const skin=mat(0x986a4c),skinLight=mat(0xa97958),hair=mat(0x211a16),hairHi=mat(0x39271e),cotton=mat(0xe4d3ae),cottonShadow=mat(0xb9a17d),woven=mat(0x76513b),red=mat(0x8d3d2c),sandals=mat(0x59432e);
function ell(parent,x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const torso=new THREE.Group();torso.position.y=1.16;avatar.add(torso);
cylinder(torso,.32,.39,.78,cotton,0,.35,0,12);
const neck=cylinder(torso,.105,.12,.16,skin,0,.82,0,10);
ell(torso,0,1.08,0,.235,.28,.22,skin);
ell(torso,0,1.27,-.01,.245,.18,.235,hair);
ell(torso,-.2,1.08,.01,.07,.17,.18,hair);ell(torso,.2,1.08,.01,.07,.17,.18,hair);
ell(torso,0,1.07,.205,.026,.035,.014,skinLight);
for(const x of [-.09,.09]){ell(torso,x,1.12,.195,.018,.012,.012,hair);ell(torso,x,1.125,.207,.007,.007,.005,mat(0x171513))}
const skirt=cylinder(avatar,.53,.37,.85,red,0,.56,0,16);skirt.position.y=.59;
const waistband=cylinder(avatar,.365,.365,.12,woven,0,1.04,0,16);
for(let i=0;i<12;i++){const a=i*Math.PI/6;const thread=box(avatar,.012,.74,.012,mat(0xc3a77c),.42*Math.cos(a),.59,.42*Math.sin(a));thread.rotation.y=-a}
const hem=cylinder(avatar,.535,.535,.065,cottonShadow,0,.18,0,16);
const blouseTrim=box(torso,.58,.08,.04,red,0,.67,.2);
for(let i=0;i<5;i++)box(torso,.018,.2,.025,red,-.18+i*.09,.45,.205);
// Arms and legs, animated with a natural walking cycle.
const limbs=[];
function limb(parent,a,b,r1,r2,material){const group=new THREE.Group();group.position.set(...a);parent.add(group);const length=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const mesh=cylinder(group,r2,r1,length,material,0,-length/2,0,10);return group}
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.34,1.72,0);torso.add(arm);limbs.push({g:arm,phase:side*Math.PI,kind:'arm'});limb(arm,[0,0,0],[side*.04,-.53,.02],.105,.075,skin);
 const hand=ell(arm,side*.04,-.56,.04,.09,.11,.08,skin);
 const leg=new THREE.Group();leg.position.set(side*.2,.2,0);avatar.add(leg);limbs.push({g:leg,phase:side*Math.PI,kind:'leg'});limb(leg,[0,0,0],[0,-.48,.02],.12,.095,skin);ell(leg,0,-.49,.11,.13,.07,.22,skin);
}
// Two long, clearly visible braids down the back.
for(const side of [-1,1]){const braid=cylinder(torso,.055,.042,.66,hair,side*.19,.66,-.12,10);braid.rotation.x=-.13;for(let i=0;i<7;i++)ell(torso,side*.19+Math.sin(i*1.7)*.035,.42+i*.075,-.12,.052,.045,.052,i%2?hair:hairHi)}
// A small woven carrying basket on her back.
const pack=new THREE.Group();pack.position.set(0,1.2,-.31);avatar.add(pack);cylinder(pack,.28,.23,.48,woven,0,.18,0,12);for(let i=0;i<8;i++){const a=i*Math.PI/4;box(pack,.025,.42,.025,wood,.24*Math.cos(a),.18,.24*Math.sin(a))}
const strap=box(avatar,.055,.62,.05,woven,-.24,1.35,.03);strap.rotation.z=-.32;
// Position and orientation.
avatar.position.set(0,0,6);avatar.rotation.y=Math.PI;
const keys=new Set();let yaw=0,pitch=-.06,locked=false,walk=0;
const start=document.querySelector('#start'),cross=document.querySelector('#crosshair');
function enter(){start.hidden=true;canvas.requestPointerLock?.()}
document.querySelector('#enter').addEventListener('click',enter);
canvas.addEventListener('click',()=>{if(start.hidden&&!locked)canvas.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;cross.style.opacity=locked?'1':'0'});
document.addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=Math.max(-.65,Math.min(.58,pitch-e.movementY*.0018))});
document.addEventListener('keydown',e=>{keys.add(e.code);if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))e.preventDefault()});
document.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>keys.clear());
const clock=new THREE.Clock();const forward=new THREE.Vector3(),right=new THREE.Vector3();
function update(dt){const f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));const s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));const moving=!!(f||s);const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');const speed=fast?5.2:2.45;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));const delta=forward.multiplyScalar(f).addScaledVector(right,s);if(delta.lengthSq()>0){delta.normalize().multiplyScalar(speed*dt);avatar.position.add(delta);avatar.position.x=THREE.MathUtils.clamp(avatar.position.x,-30,30);avatar.position.z=THREE.MathUtils.clamp(avatar.position.z,-82,25);walk+=dt*(fast?10:6)}else walk+=dt*1.5;limbs.forEach(({g,phase,kind})=>{const amp=moving?(kind==='arm'?.42:.64):.025;g.rotation.x=Math.sin(walk+phase)*amp});avatar.position.y=moving?Math.abs(Math.sin(walk*2))*.025:0;avatar.rotation.y=yaw+Math.PI;camera.position.set(avatar.position.x+Math.sin(yaw)*4.6,avatar.position.y+3.05,avatar.position.z+Math.cos(yaw)*4.6);camera.lookAt(avatar.position.x,avatar.position.y+1.25+pitch*3,avatar.position.z)}
function animate(){requestAnimationFrame(animate);const dt=Math.min(.05,clock.getDelta());update(dt);waterPlane.position.z=-60+Math.sin(clock.elapsedTime*.3)*.08;renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
