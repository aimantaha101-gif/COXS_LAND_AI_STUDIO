/** Deterministic, seeded micro-detail placement helpers. Instantiate returned points with GPU instancing. */
export type DetailPoint={x:number;z:number;scale:number;rotation:number;variant:number};
function mulberry32(seed:number):()=>number{let t=seed>>>0;return()=>{t+=0x6d2b79f5;let n=t;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return((n^(n>>>14))>>>0)/4294967296;};}
export function scatterMicroDetails(opts:{seed:number;centerX:number;centerZ:number;width:number;depth:number;count:number;minSpacing:number;minScale?:number;maxScale?:number;variants?:number}):DetailPoint[]{
 const random=mulberry32(opts.seed),count=Math.max(0,Math.min(12000,Math.floor(opts.count))),spacing=Math.max(0,opts.minSpacing);
 const minScale=Math.max(.01,opts.minScale??.65),maxScale=Math.max(minScale,opts.maxScale??1.35),variants=Math.max(1,Math.floor(opts.variants??4));
 const points:DetailPoint[]=[],minDistSq=spacing*spacing;
 for(let i=0,attempts=Math.max(count*12,count);i<attempts&&points.length<count;i++){
  const x=opts.centerX+(random()-.5)*opts.width,z=opts.centerZ+(random()-.5)*opts.depth;let clear=true;
  for(const p of points){const dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<minDistSq){clear=false;break;}}
  if(clear)points.push({x,z,scale:minScale+random()*(maxScale-minScale),rotation:random()*Math.PI*2,variant:Math.floor(random()*variants)});
 }
 return points;
}
export const MICRO_DETAIL_DENSITY={low:{pebbles:.035,leafLitter:.018,grassClumps:.08,decals:.006},medium:{pebbles:.07,leafLitter:.04,grassClumps:.16,decals:.012},high:{pebbles:.12,leafLitter:.075,grassClumps:.26,decals:.02}} as const;
