import * as THREE from 'three';
type MaterialSet={fabric:THREE.MeshStandardMaterial;dark:THREE.MeshStandardMaterial;metal:THREE.MeshStandardMaterial;plastic:THREE.MeshStandardMaterial;accent:THREE.MeshStandardMaterial};
function materials():MaterialSet{return{fabric:new THREE.MeshStandardMaterial({color:0x35483c,roughness:0.92}),dark:new THREE.MeshStandardMaterial({color:0x1c2422,roughness:0.86}),metal:new THREE.MeshStandardMaterial({color:0x69736f,roughness:0.36,metalness:0.78}),plastic:new THREE.MeshStandardMaterial({color:0x303c3b,roughness:0.55}),accent:new THREE.MeshStandardMaterial({color:0x9b4c37,roughness:0.78})};}
function add(g:THREE.Group,geo:THREE.BufferGeometry,mat:THREE.Material,p:[number,number,number]):THREE.Mesh{const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
export function createHelmetLootVisual(level:1|2|3):THREE.Group{
 const g=new THREE.Group();g.name=`COXSLAND_Helmet_L${level}`;const m=materials();const shell=add(g,new THREE.SphereGeometry(0.19+level*0.008,24,16,0,Math.PI*2,0,Math.PI*0.58),m.fabric,[0,0.04,0]);shell.scale.set(1.08,0.92,1);add(g,new THREE.TorusGeometry(0.18,0.012,8,28),m.dark,[0,-0.045,0]);add(g,new THREE.BoxGeometry(0.19,0.025,0.12),m.metal,[0,-0.08,-0.01]);for(const s of [-1,1]){add(g,new THREE.BoxGeometry(0.018,0.09,0.018),m.dark,[s*0.145,-0.07,0.03]);add(g,new THREE.BoxGeometry(0.035,0.025,0.05),m.accent,[s*0.16,-0.015,0.015]);}g.userData={itemId:`helmet.level${level}`,assetStatus:'procedural-fallback'};return g;
}
export function createVestLootVisual(level:1|2|3):THREE.Group{
 const g=new THREE.Group();g.name=`COXSLAND_Vest_L${level}`;const m=materials();add(g,new THREE.BoxGeometry(0.34,0.42,0.13),m.fabric,[0,0,0]);add(g,new THREE.BoxGeometry(0.3,0.28,0.035),m.dark,[0,0.02,-0.078]);for(const s of [-1,1]){add(g,new THREE.BoxGeometry(0.1,0.12,0.045),m.plastic,[s*0.105,0.02,-0.105]);add(g,new THREE.BoxGeometry(0.028,0.36,0.025),m.accent,[s*0.135,0,0.075]);}for(let i=0;i<3;i++)add(g,new THREE.BoxGeometry(0.07,0.09,0.045),m.dark,[-0.09+i*0.09,-0.1,-0.105]);g.userData={itemId:`vest.level${level}`,assetStatus:'procedural-fallback'};return g;
}
export function createBackpackLootVisual(level:1|2|3):THREE.Group{
 const g=new THREE.Group();g.name=`COXSLAND_Backpack_L${level}`;const m=materials();const h=0.28+level*0.055;add(g,new THREE.BoxGeometry(0.3,h,0.16),m.fabric,[0,h*0.5,0]);add(g,new THREE.BoxGeometry(0.24,h*0.38,0.045),m.dark,[0,h*0.36,-0.095]);for(const s of [-1,1]){add(g,new THREE.BoxGeometry(0.045,h*0.78,0.035),m.accent,[s*0.105,h*0.5,0.095]);add(g,new THREE.BoxGeometry(0.07,0.055,0.17),m.dark,[s*0.105,h*0.2,0]);}add(g,new THREE.BoxGeometry(0.12,0.06,0.025),m.metal,[0,h*0.55,-0.122]);g.userData={itemId:`backpack.level${level}`,assetStatus:'procedural-fallback'};return g;
}
export function createMedicalLootVisual(kind:'syringe'|'antidote'|'medkit'):THREE.Group {
 const g=new THREE.Group();g.name=`COXSLAND_Medical_${kind}`;const m=materials();
 if(kind==='syringe'){
  add(g,new THREE.CylinderGeometry(0.025,0.025,0.24,12),m.plastic,[0,0,0]);
  add(g,new THREE.CylinderGeometry(0.018,0.018,0.12,10),m.accent,[0,0.015,0]);
  add(g,new THREE.CylinderGeometry(0.006,0.006,0.11,6),m.metal,[0,-0.17,0]);
  add(g,new THREE.BoxGeometry(0.09,0.018,0.018),m.metal,[0,0.13,0]);
 } else if(kind==='antidote'){
  add(g,new THREE.CylinderGeometry(0.055,0.055,0.18,14),m.plastic,[0,0,0]);
  add(g,new THREE.CylinderGeometry(0.034,0.034,0.035,12),m.accent,[0,0.108,0]);
  add(g,new THREE.BoxGeometry(0.07,0.07,0.012),m.fabric,[0,0,0.056]);
 } else {
  add(g,new THREE.BoxGeometry(0.28,0.18,0.2),m.fabric,[0,0,0]);
  add(g,new THREE.BoxGeometry(0.29,0.035,0.21),m.accent,[0,0.02,0]);
  add(g,new THREE.BoxGeometry(0.06,0.19,0.22),m.dark,[0,0,0]);
  add(g,new THREE.BoxGeometry(0.17,0.045,0.012),m.plastic,[0,0,0.112]);
 }
 g.userData={itemId:`medical.${kind}`,assetStatus:'procedural-fallback'};return g;
}
export function createAmmoBoxLootVisual(family:'pistol'|'shortRange'|'longRange'):THREE.Group{
 const g=new THREE.Group();g.name=`COXSLAND_AmmoBox_${family}`;const m=materials();const colors={pistol:0xb28a43,shortRange:0x667b4a,longRange:0x3c526d};m.accent.color.setHex(colors[family]);add(g,new THREE.BoxGeometry(0.22,0.12,0.15),m.fabric,[0,0,0]);add(g,new THREE.BoxGeometry(0.225,0.018,0.155),m.metal,[0,0.069,0]);for(let i=0;i<3;i++)add(g,new THREE.BoxGeometry(0.025,0.055,0.012),m.dark,[-0.06+i*0.06,0.015,-0.082]);g.userData={itemId:family==='pistol'?'ammo.pistol':family==='shortRange'?'ammo.shortRange':'ammo.longRange',assetStatus:'procedural-fallback'};return g;
}
export function disposeSurvivalItemVisual(root:THREE.Object3D):void{root.traverse((node)=>{const mesh=node as THREE.Mesh;if(mesh.isMesh){mesh.geometry.dispose();const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const mat of mats)mat.dispose();}});}

export function createLootBoxVisual(): THREE.Group {
 const g=new THREE.Group();g.name='COXSLAND_WorldLootCrate';const m=materials();
 add(g,new THREE.BoxGeometry(0.72,0.42,0.52),m.fabric,[0,0.22,0]);
 add(g,new THREE.BoxGeometry(0.75,0.055,0.55),m.dark,[0,0.44,0]);
 for(const x of [-0.29,0.29]){add(g,new THREE.BoxGeometry(0.055,0.46,0.57),m.accent,[x,0.22,0]);}
 for(const z of [-0.19,0.19])add(g,new THREE.BoxGeometry(0.76,0.045,0.045),m.metal,[0,0.22,z]);
 add(g,new THREE.BoxGeometry(0.18,0.13,0.025),m.metal,[0,0.25,-0.275]);
 g.userData={kind:'world-loot-box',assetStatus:'procedural-fallback'};return g;
}
