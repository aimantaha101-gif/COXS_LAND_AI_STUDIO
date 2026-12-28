// COX'S LAND — Bangladesh-specific realistic asphalt PBR + dynamic rain wetness.
import * as THREE from 'three';
export type RealisticRoadMaterial = { material: THREE.MeshStandardMaterial; updateWeather: (rainIntensity:number,timeSec:number)=>void; dispose:()=>void };
function hash(x:number,y:number):number { const v=Math.sin(x*127.1+y*311.7)*43758.5453123; return v-Math.floor(v); }
function noise(x:number,y:number):number {
 const ix=Math.floor(x),iy=Math.floor(y),fx0=x-ix,fy0=y-iy;
 const fx=fx0*fx0*(3-2*fx0),fy=fy0*fy0*(3-2*fy0);
 const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1);
 return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a,b,fx),THREE.MathUtils.lerp(c,d,fx),fy);
}
function makeMaps(anisotropy:number) {
 const size=256,height=new Float32Array(size*size),normal=new Uint8Array(size*size*4),rough=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++) for(let x=0;x<size;x++){
  const u=x/size,v=y/size,coarse=noise(u*24,v*24),fine=hash(x*1.73,y*2.19),grain=hash(x*7.31,y*5.17);
  const aggregate=Math.pow(fine,5)*.28+Math.pow(grain,9)*.18;
  height[y*size+x]=THREE.MathUtils.clamp(.46+(coarse-.5)*.2+aggregate+.035*Math.sin(u*Math.PI*10)+.018*Math.sin(u*Math.PI*22),0,1);
  const rv=Math.round(THREE.MathUtils.clamp(.78+(coarse-.5)*.16+fine*.08-aggregate*.28,.48,.96)*255),i=(y*size+x)*4;
  rough[i]=rough[i+1]=rough[i+2]=rv;rough[i+3]=255;
 }
 for(let y=0;y<size;y++) for(let x=0;x<size;x++){
  const xm=(x-1+size)%size,xp=(x+1)%size,ym=(y-1+size)%size,yp=(y+1)%size;
  const dx=(height[y*size+xp]-height[y*size+xm])*2.1,dy=(height[yp*size+x]-height[ym*size+x])*2.1,inv=1/Math.hypot(dx,dy,1),i=(y*size+x)*4;
  normal[i]=Math.round((-dx*inv*.5+.5)*255);normal[i+1]=Math.round((-dy*inv*.5+.5)*255);normal[i+2]=Math.round((inv*.5+.5)*255);normal[i+3]=255;
 }
 const setup=(data:Uint8Array)=>{const t=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.8,1.8);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=anisotropy;t.colorSpace=THREE.NoColorSpace;t.needsUpdate=true;return t;};
 return {normal:setup(normal),roughness:setup(rough)};
}
export function createRealisticRoadMaterial(albedoMap:THREE.Texture,anisotropy:number):RealisticRoadMaterial {
 const maps=makeMaps(anisotropy),uniforms={uRoadRain:{value:0},uRoadTime:{value:0}};
 let wetness=0; let lastUpdate=0;
 const material=new THREE.MeshStandardMaterial({color:0xffffff,map:albedoMap,normalMap:maps.normal,normalScale:new THREE.Vector2(.72,.72),roughnessMap:maps.roughness,roughness:.9,metalness:.025,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 material.customProgramCacheKey=()=>'coxs-bangladesh-asphalt-rain-v1';
 material.onBeforeCompile=(shader)=>{
  shader.uniforms.uRoadRain=uniforms.uRoadRain;shader.uniforms.uRoadTime=uniforms.uRoadTime;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vRoadWorldPosition;`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vRoadWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRoadWorldPosition;uniform float uRoadRain;uniform float uRoadTime;
float roadHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float roadNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=roadHash(i),b=roadHash(i+vec2(1,0)),c=roadHash(i+vec2(0,1)),d=roadHash(i+vec2(1,1));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=vRoadWorldPosition.xz;float rain=clamp(uRoadRain,0.0,1.0);float puddle=smoothstep(.58,.84,roadNoise(p*.115+vec2(3.7,8.1)));float patch=smoothstep(.34,.78,roadNoise(p*.72+vec2(1.9,4.2)));float wet=rain*clamp(.48+puddle*.34+patch*.18,0.0,1.0);diffuseColor.rgb*=1.0-wet*.30;float glint=.985+.015*sin(p.x*2.1+p.y*1.7+uRoadTime*1.8);diffuseColor.rgb*=mix(1.0,glint,rain*puddle);}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
{vec2 p=vRoadWorldPosition.xz;float rain=clamp(uRoadRain,0.0,1.0);float puddle=smoothstep(.58,.84,roadNoise(p*.115+vec2(3.7,8.1)));float patch=smoothstep(.34,.78,roadNoise(p*.72+vec2(1.9,4.2)));float wet=rain*clamp(.45+puddle*.38+patch*.17,0.0,1.0);roughnessFactor=mix(roughnessFactor,mix(.34,.12,puddle),wet*.92);}`);
 };
 return {material,updateWeather(rain,time){const dt=lastUpdate>0?THREE.MathUtils.clamp(time-lastUpdate,0,0.1):1/60;lastUpdate=time;const target=THREE.MathUtils.clamp(rain,0,1);const rate=target>wetness?2.2:0.045;wetness+=(target-wetness)*(1-Math.exp(-dt*rate));uniforms.uRoadRain.value=wetness;uniforms.uRoadTime.value=time;},dispose(){maps.normal.dispose();maps.roughness.dispose();material.dispose();}};
}