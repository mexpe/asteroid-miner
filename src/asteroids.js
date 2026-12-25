export function createAsteroid(scene, center, radius, seed, materials) {
 const B=globalThis.BABYLON; let state=seed>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const voxels=new Map(); const root=new B.TransformNode("asteroid-"+seed,scene);root.position.copyFrom(center);
 const key=(x,y,z)=>[x,y,z].join(",");
 for(let x=-radius;x<=radius;x++)for(let y=-radius;y<=radius;y++)for(let z=-radius;z<=radius;z++){
 if(Math.hypot(x,y*1.12,z*.92)<radius+(.5-rand())*1.5){const r=rand();voxels.set(key(x,y,z),{x,y,z,type:r<.025?"gold":r<.08?"copper":r<.17?"iron":"rock"});}
 }
 const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 let meshes=[];
 function rebuild(){meshes.forEach(m=>m.dispose());meshes=[];const groups={};
 for(const v of voxels.values()){if(!dirs.some(([a,b,c])=>!voxels.has(key(v.x+a,v.y+b,v.z+c))))continue;
 const m=B.MeshBuilder.CreateBox("voxel",{size:1},scene);m.position.set(v.x,v.y,v.z);const shade=.72+.28*((Math.sin(v.x*12.9898+v.y*78.233+v.z*37.719+seed)*43758.5453)%1+1)%1;const colors=[];for(let i=0;i<m.getTotalVertices();i++)colors.push(shade,shade,shade,1);m.setVerticesData(B.VertexBuffer.ColorKind,colors);(groups[v.type]??=[]).push(m);}
 for(const [type,boxes] of Object.entries(groups)){const mesh=B.Mesh.MergeMeshes(boxes,true,true);if(mesh){mesh.parent=root;mesh.material=materials[type];meshes.push(mesh);}}
 }
 rebuild();return {root,voxels,radius,removeVoxel(x,y,z){const k=key(x,y,z),v=voxels.get(k);if(v){voxels.delete(k);rebuild();}return v;}};
}