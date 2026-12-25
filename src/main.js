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
let selected=0;function focus(){const a=asteroids[selected];camera.setTarget(a.root.position);camera.radius=a.radius*5;status.textContent="Asteroide "+(selected+1)+"/"+asteroids.length+" · "+a.voxels.size+" voxel";}
document.querySelector("#next").onclick=()=>{selected=(selected+1)%asteroids.length;focus();};focus();
engine.runRenderLoop(()=>scene.render());window.addEventListener("resize",()=>engine.resize());
}catch(e){status.textContent="Errore: "+e.message;console.error(e);}
