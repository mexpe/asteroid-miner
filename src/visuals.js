export function decorate(B,scene,ship,astronaut){
 const mats={};function mat(color,glow=false){const key=color+glow;if(!mats[key]){const m=new B.StandardMaterial(key,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.35,.35,.35);if(glow)m.emissiveColor=m.diffuseColor.scale(.9);mats[key]=m;}return mats[key];}
 function mesh(parent,name,kind,opts,pos,color,glow=false){const m=B.MeshBuilder[kind](name,opts,scene);m.parent=parent;m.position.set(...pos);m.material=mat(color,glow);m.isPickable=false;return m;}
 const box=(p,n,s,pos,c,g=false)=>mesh(p,n,"CreateBox",s,pos,c,g);
 const cyl=(p,n,s,pos,c,g=false)=>mesh(p,n,"CreateCylinder",s,pos,c,g);
 const hull=ship.getChildMeshes().find(m=>m.name==="hull");if(hull)hull.material=mat("#b9c9d4");
 const cockpit=ship.getChildMeshes().find(m=>m.name==="cockpit");if(cockpit)cockpit.setEnabled(false);
 const canopy=mesh(ship,"canopy","CreateSphere",{diameter:1,segments:8},[0,.48,.38],"#204b70");canopy.scaling.set(.95,.65,1.35);
 const nose=cyl(ship,"nose",{height:1.05,diameterTop:.18,diameterBottom:1.35,tessellation:6},[0,0,1.6],"#c4d2df");nose.rotation.x=Math.PI/2;
 box(ship,"stripe",{width:1.5,height:.04,depth:.23},[0,.37,-.48],"#ef9b35");
 const flames=[];
 for(const x of [-1,1]){
 const pod=cyl(ship,"enginePod",{height:1.65,diameter:.67,tessellation:8},[x,-.08,-.85],"#526474");pod.rotation.x=Math.PI/2;
 const nozzle=cyl(ship,"nozzle",{height:.22,diameter:.54,tessellation:10},[x,-.08,-1.72],"#152d40");nozzle.rotation.x=Math.PI/2;
 const core=cyl(ship,"core",{height:.06,diameter:.39,tessellation:10},[x,-.08,-1.86],"#52dfff",true);core.rotation.x=Math.PI/2;
 const flame=cyl(ship,"exhaust",{height:.85,diameterTop:.33,diameterBottom:.03,tessellation:8},[x,-.08,-2.27],"#42caff",true);flame.rotation.x=Math.PI/2;flames.push(flame);
 box(ship,"wingTip",{width:.13,height:.13,depth:.8},[x*1.6,-.1,-.2],x<0?"#ff4e45":"#55ffae",true);
 for(const z of [-.85,.85]){box(ship,"skid",{width:.15,height:.18,depth:.2},[x*.7,-.39,z],"#354654");}
 }
 const helmet=astronaut.getChildMeshes().find(m=>m.name==="helmet"),visor=astronaut.getChildMeshes().find(m=>m.name==="visor");helmet?.setEnabled(false);visor?.setEnabled(false);
 mesh(astronaut,"roundHelmet","CreateSphere",{diameter:.48,segments:8},[0,1.35,0],"#e8eef0");
 const glass=mesh(astronaut,"visorGlass","CreateSphere",{diameter:.43,segments:8},[0,1.36,.13],"#315d79");glass.scaling.set(.91,.67,.55);
 box(astronaut,"chestPanel",{width:.26,height:.18,depth:.06},[0,.93,.19],"#354e61");
 box(astronaut,"chestLight",{width:.12,height:.035,depth:.015},[0,.96,.23],"#53e4ff",true);
 for(const x of [-.15,.15]){const tank=cyl(astronaut,"oxygen",{height:.48,diameter:.13,tessellation:8},[x,.86,-.38],"#d9e3eb");box(astronaut,"boot",{width:.2,height:.13,depth:.33},[x,.08,.06],"#344452");}
 return {update(flying,moving,t){for(const m of flames){m.setEnabled(flying);m.scaling.y=(moving?1.1:.35)*(1+.12*Math.sin(t*.035));}}};
}
export function spaceBackdrop(B,scene){
 const tex=new B.DynamicTexture("nebula",{width:1024,height:512},scene,false);const ctx=tex.getContext();ctx.fillStyle="#030711";ctx.fillRect(0,0,1024,512);
 for(const [x,y,r,c] of [[230,210,210,"80,35,135"],[470,260,180,"20,65,125"],[780,120,160,"100,35,65"]]){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+c+",0.45)");g.addColorStop(1,"rgba("+c+",0)");ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);}
 for(let i=0;i<700;i++){const x=Math.random()*1024,y=Math.random()*512;ctx.fillStyle="rgba(210,230,255,"+(.15+Math.random()*.7)+")";ctx.fillRect(x,y,Math.random()<.05?2:1,1);}tex.update();
 const sky=B.MeshBuilder.CreateSphere("nebulaSky",{diameter:700,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene);const sm=new B.StandardMaterial("sky",scene);sm.emissiveTexture=tex;sm.disableLighting=true;sm.backFaceCulling=false;sky.material=sm;sky.isPickable=false;
 const planet=B.MeshBuilder.CreateSphere("planet",{diameter:58,segments:20},scene);planet.position.set(105,-42,150);const pm=new B.StandardMaterial("planetMat",scene);pm.diffuseColor=new B.Color3(.24,.42,.61);pm.emissiveColor=new B.Color3(.025,.045,.08);planet.material=pm;planet.isPickable=false;
}
export function makeDebris(B,scene){const pool=[];for(let i=0;i<18;i++){const m=B.MeshBuilder.CreateBox("chip",{size:.11},scene);const mat=new B.StandardMaterial("chip"+i,scene);m.material=mat;m.isPickable=false;m.setEnabled(false);pool.push({m,v:B.Vector3.Zero(),life:0});}return {burst(p,color){for(const a of pool){a.m.position.copyFrom(p);a.m.material.diffuseColor=color;a.v.set((Math.random()-.5)*5,Math.random()*3,(Math.random()-.5)*5);a.life=.3+Math.random()*.5;a.m.setEnabled(true);}},update(dt){for(const a of pool){if(a.life<=0)continue;a.life-=dt;a.m.position.addInPlace(a.v.scale(dt));a.v.y-=dt*2;a.m.rotation.x+=dt*5;if(a.life<=0)a.m.setEnabled(false);}}};}
