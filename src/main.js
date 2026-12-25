import {decorate,spaceBackdrop,makeDebris} from "./visuals.js";
import {createAsteroid} from "./asteroids.js";
const B=globalThis.BABYLON, status=document.querySelector("#status");
try{
const engine=new B.Engine(document.querySelector("#world"),true,{},true);
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.008,.015,.035,1);
const camera=new B.ArcRotateCamera("camera",-.9,1.15,65,B.Vector3.Zero(),scene);camera.attachControl(engine.getRenderingCanvas(),true);camera.lowerRadiusLimit=8;camera.upperRadiusLimit=180;camera.wheelPrecision=12;camera.pinchPrecision=20;
const light=new B.HemisphericLight("ambient",new B.Vector3(0,1,0),scene);light.intensity=.85;
const sun=new B.DirectionalLight("sun",new B.Vector3(-1,-.6,.5),scene);sun.intensity=1.25;sun.diffuse=new B.Color3(1,.86,.72);light.groundColor=new B.Color3(.16,.24,.42);
const materials={};for(const [type,color] of Object.entries({rock:"#777783",iron:"#a5a8b4",copper:"#b76b42",gold:"#e5bd51"})){const m=new B.StandardMaterial(type,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.08,.08,.08);materials[type]=m;}
const stars=new B.PointsCloudSystem("stars",1.5,scene);stars.addPoints(1000,p=>{const a=Math.random()*Math.PI*2,z=Math.random()*2-1,r=Math.sqrt(1-z*z);p.position=new B.Vector3(220*r*Math.cos(a),220*z,220*r*Math.sin(a));p.color=new B.Color4(.8,.87,1,1);});stars.buildMeshAsync().then(m=>{m.isPickable=false;});
spaceBackdrop(B,scene);const debris=makeDebris(B,scene);
const asteroids=[];for(let i=0;i<10;i++){const a=i*2.39996;const d=i===0?0:24+Math.sqrt(i)*13;asteroids.push(createAsteroid(scene,new B.Vector3(Math.cos(a)*d,Math.sin(i*1.8)*12,Math.sin(a)*d),4+i%4,1234+i*71,materials));}
let selected=0,landed=false,walking=false,landingAsteroid=null;
const bag={rock:0,iron:0,copper:0,gold:0},cargo={...bag},total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const names={rock:"Roccia",iron:"Ferro",copper:"Rame",gold:"Oro"};
const inventory=document.createElement("div");inventory.className="inventory";inventory.style.cssText="font-size:12px;line-height:1.5";document.querySelector("header").append(inventory);
const notice=document.createElement("div");notice.style.cssText="color:#f4ce79;font-size:12px";document.querySelector("header").append(notice);
function refresh(){inventory.textContent="Zaino "+total(bag)+"/20 · "+Object.keys(bag).map(k=>names[k]+" "+bag[k]).join(" | ")+" — Stiva "+total(cargo)+"/200 · "+Object.keys(cargo).map(k=>names[k]+" "+cargo[k]).join(" | ");}
function deposit(){if(!landed||!walking||B.Vector3.Distance(astronaut.position,ship.position)>3.5){notice.textContent="Avvicinati alla nave";return;}let n=0;for(const k of Object.keys(bag)){const q=Math.min(bag[k],200-total(cargo));bag[k]-=q;cargo[k]+=q;n+=q;}notice.textContent=n?"Depositati "+n+" materiali":total(cargo)>=200?"Stiva piena":"Zaino vuoto";refresh();}
refresh();
const ship=new B.TransformNode("ship",scene);ship.position.set(0,0,-18);
function part(name,opts,pos,color){const m=B.MeshBuilder.CreateBox(name,opts,scene);m.parent=ship;m.position.set(...pos);const mat=new B.StandardMaterial(name,scene);mat.diffuseColor=B.Color3.FromHexString(color);m.material=mat;return m;}
part("hull",{width:1.6,height:.7,depth:2.6},[0,0,0],"#c4d2e4");
part("cockpit",{width:.85,height:.5,depth:1},[0,.5,.45],"#397ca8");
for(const x of [-1,1]){part("wing",{width:1.3,height:.18,depth:1.5},[x,-.15,-.3],"#899bb0");part("engine",{width:.55,height:.55,depth:1},[x,-.1,-.9],"#ef9347");}
const astronaut=new B.TransformNode("astronaut",scene);
function suit(name,size,pos,color){const m=B.MeshBuilder.CreateBox(name,size,scene);m.parent=astronaut;m.position.set(...pos);const mat=new B.StandardMaterial(name,scene);mat.diffuseColor=B.Color3.FromHexString(color);m.material=mat;return m;}
suit("torso",{width:.48,height:.55,depth:.32},[0,.85,0],"#eeeeee");
suit("helmet",{size:.43},[0,1.35,0],"#eeeeee");
suit("visor",{width:.35,height:.22,depth:.05},[0,1.37,.23],"#387ba0");
suit("backpack",{width:.38,height:.45,depth:.2},[0,.85,-.24],"#db9a45");
const legs=[];for(const x of [-.14,.14])legs.push(suit("leg",{width:.19,height:.55,depth:.23},[x,.28,0],"#d4dce6"));
for(const x of [-.34,.34])suit("arm",{width:.16,height:.48,depth:.19},[x,.85,0],"#eeeeee");
const visual=decorate(B,scene,ship,astronaut);astronaut.setEnabled(false);
function surface(a,x,z,feet=null){const ix=Math.round(x-a.root.position.x),iz=Math.round(z-a.root.position.z);let top=-Infinity;for(let y=a.radius+1;y>=-a.radius;y--){if(a.voxels.has([ix,y,iz].join(","))&&!a.voxels.has([ix,y+1,iz].join(","))&&!a.voxels.has([ix,y+2,iz].join(","))&&(feet===null||Math.abs(a.root.position.y+y+.5-feet)<=1.1)){top=y;break;}}return Number.isFinite(top)?a.root.position.y+top+.5:null;}
function exitShip(){if(!landed)return;if(walking){if(B.Vector3.Distance(astronaut.position,ship.position)>3.5)return;deposit();walking=false;astronaut.setEnabled(false);camera.radius=12;return;}
const a=landingAsteroid;for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[1,1]]){const x=ship.position.x+dx,z=ship.position.z+dz,y=surface(a,x,z);if(y!==null){astronaut.position.set(x,y,z);walking=true;aim=null;astronaut.setEnabled(true);camera.radius=6;return;}}}
camera.radius=12;camera.lowerRadiusLimit=5;camera.upperRadiusLimit=35;camera.setTarget(ship.position.clone());
const keys=new Set();window.addEventListener("keydown",e=>{keys.add(e.code);if(e.code==="KeyE"&&!e.repeat)land();if(e.code==="KeyQ"&&!e.repeat)exitShip();if(e.code==="Space"&&!e.repeat){e.preventDefault();mine();}if(e.code==="KeyT"&&!e.repeat)deposit();});window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
const panel=document.createElement("div");panel.className="controls";panel.style.cssText="position:fixed;bottom:16px;left:12px;right:12px;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;pointer-events:none";
for(const [label,key] of [["◀","KeyA"],["▲","KeyW"],["▼","KeyS"],["▶","KeyD"],["Su","KeyR"],["Giù","KeyF"]]){const b=document.createElement("button");b.textContent=label;b.style.cssText="pointer-events:auto;touch-action:none;min-width:44px";b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(key);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(key);panel.append(b);}
const action=document.createElement("button");action.textContent="Atterra / Decolla";action.onclick=land;panel.append(action);const exit=document.createElement("button");exit.textContent="Esci / Sali";exit.onclick=exitShip;panel.append(exit);
const dig=document.createElement("button");dig.textContent="Scava";dig.onclick=()=>mine();panel.append(dig);
const unload=document.createElement("button");unload.textContent="Deposita";unload.onclick=deposit;panel.append(unload);document.body.append(panel);
let aim=null,lastMine=0;
const marker=B.MeshBuilder.CreateBox("target",{size:1.035},scene);const markerMat=new B.StandardMaterial("targetMat",scene);markerMat.wireframe=true;markerMat.emissiveColor=new B.Color3(1,.8,.15);marker.material=markerMat;marker.isPickable=false;marker.setEnabled(false);
function targetFromPick(p){if(!walking||!p?.hit||!p.pickedPoint||p.pickedMesh.parent!==landingAsteroid.root)return null;const n=p.getNormal(true);if(!n)return null;const q=p.pickedPoint.subtract(n.scale(.02)).subtract(landingAsteroid.root.position);const x=Math.round(q.x),y=Math.round(q.y),z=Math.round(q.z);return landingAsteroid.voxels.get([x,y,z].join(","))||null;}
scene.onPointerObservable.add(info=>{if(info.type===B.PointerEventTypes.POINTERTAP&&walking){const v=targetFromPick(scene.pick(scene.pointerX,scene.pointerY,m=>m.parent===landingAsteroid.root));if(v){aim=v;notice.textContent="Bersaglio: "+names[v.type];}}});
function autoTarget(){const p=astronaut.position,dir=new B.Vector3(Math.sin(astronaut.rotation.y),0,Math.cos(astronaut.rotation.y));const ray=new B.Ray(p.add(new B.Vector3(0,1,0)),dir.add(new B.Vector3(0,-.55,0)).normalize(),3);return targetFromPick(scene.pickWithRay(ray,m=>m.parent===landingAsteroid.root));}
function mine(){if(!walking)return;if(performance.now()-lastMine<250)return;if(total(bag)>=20){notice.textContent="Zaino pieno: torna alla nave";return;}const v=aim||autoTarget();if(!v){notice.textContent="Tocca un blocco vicino o guardalo";return;}const world=landingAsteroid.root.position.add(new B.Vector3(v.x,v.y,v.z));if(B.Vector3.Distance(world,astronaut.position.add(new B.Vector3(0,.6,0)))>3){notice.textContent="Blocco troppo lontano";aim=null;return;}
if(Math.abs(world.x-ship.position.x)<1.8&&Math.abs(world.z-ship.position.z)<1.8){notice.textContent="Zona di atterraggio protetta";aim=null;return;}
const under=Math.round(astronaut.position.x-landingAsteroid.root.position.x)===v.x&&Math.round(astronaut.position.z-landingAsteroid.root.position.z)===v.z&&Math.abs(world.y+.5-astronaut.position.y)<.1;
if(under){const below=landingAsteroid.voxels.has([v.x,v.y-1,v.z].join(","));if(!below){notice.textContent="Non scavare nel vuoto sotto i piedi";return;}}
const removed=landingAsteroid.removeVoxel(v.x,v.y,v.z);aim=null;if(removed){debris.burst(world,materials[removed.type].diffuseColor);lastMine=performance.now();bag[removed.type]++;if(under)astronaut.position.y-=1;notice.textContent="+1 "+names[removed.type];refresh();}}

function land(){if(walking)return;const a=asteroids[selected];if(landed){ship.position.y+=landingAsteroid.radius+2;landed=false;landingAsteroid=null;return;}if(B.Vector3.Distance(ship.position,a.root.position)>a.radius+9)return;
let top=-Infinity;for(const v of a.voxels.values())if(Math.abs(v.x)<=1&&Math.abs(v.z)<=1)top=Math.max(top,v.y);if(!Number.isFinite(top))return;ship.position.copyFrom(a.root.position.add(new B.Vector3(0,top+1,0)));ship.rotation.y=0;landed=true;landingAsteroid=a;}
document.querySelector("#next").onclick=()=>{if(!landed)selected=(selected+1)%asteroids.length;};
document.querySelector("small").textContent="V0.6 · Deep Space";document.querySelector("header p").textContent="WASD: movimento · E: atterra · Q: esci/sali · Spazio: scava · T: deposita";
scene.onBeforeRenderObservable.add(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.05),a=asteroids[selected];visual.update(!landed,keys.size>0,performance.now());debris.update(dt);if(!landed){const forward= camera.target.subtract(camera.position);forward.y=0;forward.normalize();const right=new B.Vector3(forward.z,0,-forward.x);const move=B.Vector3.Zero();if(keys.has("KeyW"))move.addInPlace(forward);if(keys.has("KeyS"))move.subtractInPlace(forward);if(keys.has("KeyD"))move.addInPlace(right);if(keys.has("KeyA"))move.subtractInPlace(right);if(keys.has("KeyR"))move.y++;if(keys.has("KeyF"))move.y--;if(move.lengthSquared()>0){move.normalize();const next=ship.position.add(move.scale(dt*9));if(!asteroids.some(o=>B.Vector3.Distance(next,o.root.position)<o.radius+1.6))ship.position.copyFrom(next);if(Math.abs(move.x)+Math.abs(move.z)>.01)ship.rotation.y=Math.atan2(move.x,move.z);}}
if(walking){const forward=camera.target.subtract(camera.position);forward.y=0;forward.normalize();const right=new B.Vector3(forward.z,0,-forward.x),move=B.Vector3.Zero();if(keys.has("KeyW"))move.addInPlace(forward);if(keys.has("KeyS"))move.subtractInPlace(forward);if(keys.has("KeyD"))move.addInPlace(right);if(keys.has("KeyA"))move.subtractInPlace(right);
let moving=false;if(move.lengthSquared()>0){move.normalize();const p=astronaut.position.add(move.scale(dt*2.8)),y=surface(landingAsteroid,p.x,p.z,astronaut.position.y);if(y!==null&&Math.abs(y-astronaut.position.y)<=1.1){p.y=y;astronaut.position.copyFrom(p);moving=true;}astronaut.rotation.y=Math.atan2(move.x,move.z);}
legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(performance.now()/100+i*Math.PI)*.45:0);}
dig.disabled=!walking;unload.disabled=!walking;const target=walking?(aim||autoTarget()):null;marker.setEnabled(!!target);if(target)marker.position.copyFrom(landingAsteroid.root.position.add(new B.Vector3(target.x,target.y,target.z)));exit.disabled=!landed;action.disabled=walking;exit.textContent=walking?"Sali a bordo":"Esci dalla nave";
camera.setTarget(walking?astronaut.position.add(new B.Vector3(0,.8,0)):ship.position.clone());const distance=B.Vector3.Distance(ship.position,a.root.position);status.textContent="Bersaglio "+(selected+1)+"/10 · distanza "+distance.toFixed(1)+" · "+(walking?"A piedi · nave "+B.Vector3.Distance(astronaut.position,ship.position).toFixed(1)+" m":landed?"Atterrato":distance<=a.radius+9?"Atterraggio disponibile":"In volo");});
engine.runRenderLoop(()=>scene.render());window.addEventListener("resize",()=>engine.resize());
}catch(e){status.textContent="Errore: "+e.message;console.error(e);}
