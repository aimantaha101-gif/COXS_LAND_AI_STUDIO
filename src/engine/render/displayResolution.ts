/** Display-resolution policy: keep the presented render at least 1920 pixels on its long edge. On constrained devices this is an output target, not a promise of native 1080p shading. */
export const MIN_HD_LONG_EDGE = 1920;
export type RenderSize = { width: number; height: number; pixelRatio: number };
export function getMinimumHdRenderSize(cssWidth: number, cssHeight: number, devicePixelRatio: number, maxPixelRatio: number, minimumLongEdge = MIN_HD_LONG_EDGE): RenderSize {
 const width=Math.max(1,Math.floor(cssWidth)), height=Math.max(1,Math.floor(cssHeight));
 const nativeRatio=Math.max(0.5,Math.min(devicePixelRatio||1,maxPixelRatio||1));
 const pixelRatio=minimumLongEdge > 0 ? Math.max(nativeRatio,minimumLongEdge/Math.max(width,height)) : nativeRatio;
 return {width:Math.max(minimumLongEdge > 0 ? MIN_HD_LONG_EDGE : 1,Math.round(width*pixelRatio)),height:Math.max(1,Math.round(height*pixelRatio)),pixelRatio};
}
