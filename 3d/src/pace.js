// How often to draw. Every picture costs battery, and most of the time in the room nothing moves fast: a cat that sits, sleeps or
// washes looks the same at thirty pictures a second as at sixty. So the page says how much is going on and this picks every n-th beat
// of the screen: whole beats, because an uneven rhythm looks worse than a slow one. A screen that beats 120 times is not followed.
export class Pace{
  constructor(){this.hz=1/60;this.last=0;this.n=0;this.want=60;this.long=0;}
  // now: milliseconds of this beat, want: pictures a second. True when this one is to be drawn
  beat(now,want){const gap=(now-this.last)/1000;this.last=now;if(gap>.002&&gap<.045)this.hz+=(gap-this.hz)*(gap<this.hz?.2:.03); // late beats say little about the screen
    if(want!==this.want){this.long=0;if(want>this.want)this.n=99;this.want=want;}else this.long+=Math.min(gap,.1); // faster at once
    if(++this.n<this.every)return false;this.n=0;return true;}
  get every(){return Math.max(1,Math.floor(1/(this.want*this.hz)+.4));}
  // at full speed for a while: only then does the time a picture takes say something about the phone
  get full(){return this.want>=60&&this.long>.5;}
}
