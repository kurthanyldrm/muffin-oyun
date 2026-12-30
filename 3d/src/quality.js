// How many pixels to draw. Watches the frame time and gives up sharpness only when that really helps,
// and gives it back when the phone turns out to have room. Plain logic: the page says how long each frame took.
export class Quality{
  // start: first try; min and max: pixel ratios; ceil: the most this phone managed before, if known; lite, half: as it ended last time
  constructor({start,min=.75,max,ceil=99,lite=false,half=false,extra=false,beat=1/60}){this.extra=extra;this.f=beat*60;this.brisk=beat<.01; // brisk: a screen of 120. There a late picture is the reason to fall back to 60 (half), less fur is not worth it
    this.plain=false; // extra: there are shadows and mirrors that can be left out before the picture loses sharpness
    this.min=min;this.max=Math.max(min,Math.min(max,ceil));this.px=Math.max(min,Math.min(start,this.max));this.lite=lite;this.half=half;this.avg=(half?1/30:1/60)*this.f;this.slow=0;this.good=0;this.trial=null;this.stop=0;this.found=ceil<max?ceil:0;}
  // returns true when px, lite or half changed
  frame(dt){if(!(dt>0)||dt>.2||this.half)return false; // a pause, not a frame
    this.avg+=((this.brisk?Math.min(dt,.022):dt)-this.avg)*Math.min(1,dt/.5);const f=this.f,bad=this.avg>Math.max(f*(this.brisk?.019:.0195),this.stop);
    this.slow=bad?this.slow+dt:Math.max(0,this.slow-dt*2);this.good=this.avg<f*(this.brisk?.0175:.0185)?this.good+dt:Math.max(0,this.good-dt*3);
    if(this.trial){const t=this.trial;t.t+=dt;if(t.t<2)return false;this.trial=null;
      if(t.extra){this.slow=0;this.extra=false;if(this.avg>t.was*.95)this.plain=false;return false;} // did not help: they were not the reason, back they come
      if(this.avg>t.was*.95){ // no better. The screen only counts in whole ticks, so one step may just have been too small: give everything once
        const o=t.from||t;if(this.px>this.min+.01||!this.lite){this.px=this.min;this.lite=true;this.trial={px:t.px,lite:t.lite,was:t.was,t:0,from:o};return true;}
        // still no better: pixels were not the problem (battery saver holds every page at 30, say), so take it all back
        this.px=o.px;this.lite=o.lite;this.stop=this.avg*1.3;this.slow=0;if(this.avg>.0205*f&&this.avg<.0305*f||this.brisk)this.half=true;return true;} // neither 60 nor 30: an even 30 instead
      if(t.px>this.px){this.max=Math.max(this.min,t.px-.1);this.found=this.max;}this.slow=0;return false;}
    if(this.slow<(this.avg>.027*f?.8:1.5))return false;
    const t={px:this.px,lite:this.lite,was:this.avg,t:0};
    if(this.extra&&!this.plain){this.plain=true;t.extra=true;this.trial=t;this.slow=0;return false;}
    // the slower it is, the bigger the step: time goes with the number of pixels, the square of px
    if(this.px>this.min+.01)this.px=Math.max(this.min,Math.min(this.px-(this.px>1?.25:.15),this.px*Math.sqrt(Math.max(.4,.0165*f/this.avg))));else if(!this.lite)this.lite=true;
    else{if(this.slow>3&&(this.avg<.0305*f||this.brisk)){this.half=true;return true;}return false;}
    this.trial=t;this.slow=0;return true;}
  // between runs, where nobody notices a new picture size
  rest(){if(this.half||this.good<8||this.trial||this.px>this.max-.05)return false;this.px=Math.min(this.max,this.px+.2);this.good=0;return true;}
}
