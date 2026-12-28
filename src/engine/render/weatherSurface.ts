// Shared match-weather ground response for COX'S LAND.
// A slow soil-saturation reservoir keeps earth, grass and low ground damp after rain stops.
import * as THREE from 'three';
export type WeatherSurfaceSystem = {
 uniforms:{uRainWetness:{value:number};uGroundSaturation:{value:number};uWeatherTime:{value:number};uWeatherWind:{value:number}};
 update:(rain:number,wind:number,timeSec:number,dtSeconds:number)=>void;
};
export function createWeatherSurfaceSystem():WeatherSurfaceSystem {
 const uniforms={
  uRainWetness:{value:0},
  uGroundSaturation:{value:0},
  uWeatherTime:{value:0},
  uWeatherWind:{value:0.35},
 };
 let saturation=0;
 let wetness=0;
 let lastTime=0;
 return {
  uniforms,
  update(rain,wind,timeSec,dtSeconds){
   const dt=THREE.MathUtils.clamp(dtSeconds,0,0.12);
   const r=THREE.MathUtils.clamp(rain,0,1);
   // Rain rapidly wets exposed surfaces; soil saturation builds more slowly.
   wetness+=(r-wetness)*(1-Math.exp(-dt*(r>wetness?3.8:0.055)));
   saturation+=(r-saturation)*(1-Math.exp(-dt*(r>saturation?0.72:0.012)));
   // Keep a small residual dampness briefly after a shower, then dry naturally.
   if(r<0.025) saturation=Math.max(0,saturation-dt*(0.0018+wind*0.0012));
   uniforms.uRainWetness.value=wetness;
   uniforms.uGroundSaturation.value=THREE.MathUtils.clamp(saturation,0,1);
   uniforms.uWeatherTime.value=timeSec;
   uniforms.uWeatherWind.value=THREE.MathUtils.clamp(wind,0,1);
   lastTime=timeSec;
  },
 };
}
