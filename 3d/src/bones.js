// The bones of everybody go to the graphics chip once for each picture, and before anything is drawn. three.js sends them again for every
// pass (shadow, mirror, picture) and in the middle of it; an iPhone then has to put the half finished picture aside and take it up again.
import * as T from 'three';
const send=T.Skeleton.prototype.update,seen=new Map();let now=0;
T.Skeleton.prototype.update=function(){seen.set(this,now);if(this.at===now)return;this.at=now;send.call(this);};
export const picture=()=>{now++;};
// after everything has moved, before the first pass
export function ahead(R){for(const[s,n]of seen){if(n<now-1){seen.delete(s);continue;}if(!s.boneTexture)continue;s.update();R.initTexture(s.boneTexture);}}
