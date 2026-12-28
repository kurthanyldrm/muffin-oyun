// The parquet of the living room as a mirror. (There was light from the window here as well, a beam and a patch on the floor.
// On a phone it looked like haze and dirt on the rug, so it is gone.)
import * as T from 'three';
export const SEEN=5; // layer of the things that the parquet mirrors
// ---- the parquet as a mirror: the room once more, seen from below the floor, small and without the floor itself
export function makeMirror(R){
  const rt=new T.WebGLRenderTarget(16,16,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  // drawn with the very same shaders as the picture itself, colours and all, so nothing has to be prepared a second time for it
  rt.isXRRenderTarget=true;rt.texture.colorSpace=T.SRGBColorSpace;rt.texture.internalFormat='RGBA8';
  const c=new T.PerspectiveCamera(),look=new T.Vector3(),m=new T.Matrix4(),half=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);c.layers.set(SEEN);
  return{rt,m,draw(scene,cam,w,h){w=Math.max(16,w|0);h=Math.max(16,h|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
    cam.updateMatrixWorld();look.set(0,0,-1).transformDirection(cam.matrixWorld).add(cam.position);c.position.copy(cam.position);c.position.y*=-1;look.y*=-1;c.up.set(0,1,0).transformDirection(cam.matrixWorld);c.up.y*=-1;c.up.negate();c.up.multiplyScalar(-1);
    c.lookAt(look);c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    m.copy(half).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const was=R.getRenderTarget(),auto=R.autoClear;R.autoClear=true;R.setRenderTarget(rt);R.render(scene,c);R.setRenderTarget(was);R.autoClear=auto;}};
}
