import {createAsteroid} from "./asteroids.js";
const B=globalThis.BABYLON, status=document.querySelector("#status");
try{
const engine=new B.Engine(document.querySelector("#world"),true,{},true);
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.008,.015,.035,1);
const camera=new B.ArcRotateCamera("camera",-.9,1.15,65,B.Vector3.Zero(),scene);camera.attachControl(engine.getRenderingCanvas(),true);camera.lowerRadiusLimit=8;camera.upperRadiusLimit=180;camera.wheelPrecision=12;camera.pinchPrecision=20;
const light=new B.HemisphericLight("ambient",new B.Vector3(0,1,0),scene);light.intensity=.65;
const sun=new B.DirectionalLight("sun",new B.Vector3(-1,-.6,.5),scene);sun.intensity=1.5;
const materials={};for(const [type,color] of Object.entries({rock:"#777783",iron:"#a5a8b4",copper:"#b76b42",gold:"#e5bd51"})){const m=new B.StandardMaterial(type,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.08,.08,.08);materials[type]=m;}
const stars=new B.PointsCloudSystem("stars",1.5,scene);stars.addPoints(1000,p=>{const a=Math.random()*Math.PI*2,z=Math.random()*2-1,r=Math.sqrt(1-z*z);p.position=new B.Vector3(220*r*Math.cos(a),220*z,220*r*Math.sin(a));p.color=new B.Color4(.8,.87,1,1);});stars.buildMeshAsync().then(m=>{m.isPickable=false;});
const asteroids=[];for(let i=0;i<10;i++){const a=i*2.39996;const d=i===0?0:24+Math.sqrt(i)*13;asteroids.push(createAsteroid(scene,new B.Vector3(Math.cos(a)*d,Math.sin(i*1.8)*12,Math.sin(a)*d),4+i%4,1234+i*71,materials));}
let selected=0,landed=false;
const ship=new B.TransformNode("ship",scene);ship.position.set(0,0,-18);
function part(name,opts,pos,color){const m=B.MeshBuilder.CreateBox(name,opts,scene);m.parent=ship;m.position.set(...pos);const mat=new B.StandardMaterial(name,scene);mat.diffuseColor=B.Color3.FromHexString(color);m.material=mat;return m;}
part("hull",{width:1.6,height:.7,depth:2.6},[0,0,0],"#c4d2e4");
part("cockpit",{width:.85,height:.5,depth:1},[0,.5,.45],"#397ca8");
for(const x of [-1,1]){part("wing",{width:1.3,height:.18,depth:1.5},[x,-.15,-.3],"#899bb0");part("engine",{width:.55,height:.55,depth:1},[x,-.1,-.9],"#ef9347");}
camera.radius=12;camera.lowerRadiusLimit=5;camera.upperRadiusLimit=35;camera.setTarget(ship.position.clone());
const keys=new Set();window.addEventListener("keydown",e=>{keys.add(e.code);if(e.code==="KeyE"&&!e.repeat)land();});window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
const panel=document.createElement("div");panel.style.cssText="position:fixed;bottom:16px;left:12px;right:12px;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;pointer-events:none";
for(const [label,key] of [["◀","KeyA"],["▲","KeyW"],["▼","KeyS"],["▶","KeyD"],["Su","KeyR"],["Giù","KeyF"]]){const b=document.createElement("button");b.textContent=label;b.style.cssText="pointer-events:auto;touch-action:none;min-width:44px";b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(key);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(key);panel.append(b);}
const action=document.createElement("button");action.textContent="Atterra / Decolla";action.onclick=land;panel.append(action);document.body.append(panel);
function land(){const a=asteroids[selected];if(landed){ship.position.y+=4;landed=false;return;}if(B.Vector3.Distance(ship.position,a.root.position)>a.radius+9)return;
let top=-Infinity;for(const v of a.voxels.values())if(Math.abs(v.x)<=1&&Math.abs(v.z)<=1)top=Math.max(top,v.y);if(!Number.isFinite(top))return;ship.position.copyFrom(a.root.position.add(new B.Vector3(0,top+1,0)));ship.rotation.y=0;landed=true;}
document.querySelector("#next").onclick=()=>{selected=(selected+1)%asteroids.length;};
document.querySelector("small").textContent="V0.2 · Flight";document.querySelector("header p").textContent="WASD: volo · R/F: quota · E: atterra · Trascina: visuale";
scene.onBeforeRenderObservable.add(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.05),a=asteroids[selected];if(!landed){const forward= camera.target.subtract(camera.position);forward.y=0;forward.normalize();const right=new B.Vector3(forward.z,0,-forward.x);const move=B.Vector3.Zero();if(keys.has("KeyW"))move.addInPlace(forward);if(keys.has("KeyS"))move.subtractInPlace(forward);if(keys.has("KeyD"))move.addInPlace(right);if(keys.has("KeyA"))move.subtractInPlace(right);if(keys.has("KeyR"))move.y++;if(keys.has("KeyF"))move.y--;if(move.lengthSquared()>0){move.normalize();const next=ship.position.add(move.scale(dt*9));if(!asteroids.some(o=>B.Vector3.Distance(next,o.root.position)<o.radius+1.6))ship.position.copyFrom(next);if(Math.abs(move.x)+Math.abs(move.z)>.01)ship.rotation.y=Math.atan2(move.x,move.z);}}
camera.setTarget(ship.position.clone());const distance=B.Vector3.Distance(ship.position,a.root.position);status.textContent="Bersaglio "+(selected+1)+"/10 · distanza "+distance.toFixed(1)+" · "+(landed?"Atterrato":distance<=a.radius+9?"Atterraggio disponibile":"In volo");});
engine.runRenderLoop(()=>scene.render());window.addEventListener("resize",()=>engine.resize());
}catch(e){status.textContent="Errore: "+e.message;console.error(e);}
