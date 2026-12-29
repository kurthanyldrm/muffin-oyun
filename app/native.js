// The shell of the iOS app round the game: what a page in a browser cannot do. The game (3d/src/main.js) knows it as MUFFIN_APP
// and gets on without it. Loaded before the game, which is started from here once the save is certain to be there.
import {App} from '@capacitor/app';
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {Haptics,ImpactStyle,NotificationType} from '@capacitor/haptics';
import {LocalNotifications as Notes} from '@capacitor/local-notifications';
import {Share} from '@capacitor/share';
import {registerPlugin} from '@capacitor/core';
const quiet=p=>Promise.resolve(p).catch(()=>{}),file=k=>({path:'save/'+k+'.json',directory:Directory.Library});
// ---- a copy of the save outside the web view, whose memory the system may clear. It is only read when the first one is missing
const kept={};let line=Promise.resolve();
const keep=(k,v)=>{if(typeof v!=='string'||kept[k]===v)return;kept[k]=v;line=line.then(()=>quiet(Filesystem.writeFile({...file(k),data:v,encoding:Encoding.UTF8,recursive:true})));};
async function restore(){for(const k of['muffin3d_v1','muffinSave_v4','muffin3d_album'])try{if(localStorage.getItem(k)!==null)continue;const{data}=await Filesystem.readFile({...file(k),encoding:Encoding.UTF8});JSON.parse(data);localStorage.setItem(k,data);}catch{}}
// ---- messages. The whole plan is replaced every time; the phone keeps it and needs neither the app nor the net for it
let plan='',busy=Promise.resolve();
async function lay(l){const{display}=await Notes.checkPermissions(),key=display+JSON.stringify(l.map(q=>[Math.round(q.at/6e5),q.kind]));if(key===plan)return;const old=(await Notes.getPending()).notifications;if(old.length)await Notes.cancel({notifications:old.map(n=>({id:n.id}))});
  if(display==='granted'&&l.length)await Notes.schedule({notifications:l.map((q,i)=>({id:i+1,title:q.title,body:q.body,sound:'miyav.wav',schedule:{at:new Date(q.at)}}))});plan=key;}
const seen=()=>quiet(Notes.removeAllDeliveredNotifications());
// ---- a line that starts with muffin://kayit/ brings a save, muffin://dene a sample message after a quarter of a minute
// The phone gives the link the app was started with again after every start of the page, and sometimes twice: once is enough
let waiting='',last=['',0];try{last=JSON.parse(sessionStorage.getItem('opened'))||last;}catch{}
const open=(url,start)=>{if(!url||url===last[0]&&(start||Date.now()-last[1]<8000))return;last=[url,Date.now()];try{sessionStorage.setItem('opened',JSON.stringify(last));}catch{}
  if(/^muffin:\/\/dene\b/.test(url||''))return void quiet(Notes.schedule({notifications:[{id:99,title:'Muffin acıktı',body:'Bu bir deneme. Boş mama kabının başında oturuyor.',sound:'miyav.wav',schedule:{at:new Date(Date.now()+15000)}}]})); // to see what one looks like
  if(/^muffin:\/\/siralama\b/.test(url||''))return void app.onBoard?.();
  {const m=/^muffin:\/\/([cvb])\/([\w-]+)$/.exec(url||'');if(m){location.hash=`#${m[1]}=${m[2]}`;return;}} // a challenge or a visit, as in the browser
  const m=/^muffin:\/\/kayit\/(.+)$/.exec(url||'');if(!m)return;if(app.onSave)app.onSave(m[1]);else waiting=m[1];};
// ---- the ranking of Game Center (GameCenter.swift). One list; Apple keeps the best of a week apart from the best of all time
const Center=registerPlugin('GameCenter'),LIST='com.ekursoft.muffin.puan',board={
  enter:ask=>Center.enter({ask:!!ask}).catch(()=>({on:false})),send:score=>Center.submit({board:LIST,score}),top:scope=>Center.top({board:LIST,scope,count:50})};
let hook=null;const app={board,
  reminders(l){busy=busy.then(()=>quiet(lay(l)));},
  async ask(){try{return(await Notes.requestPermissions()).display==='granted';}catch{return false;}},
  buzz(n){if(Array.isArray(n))return quiet(Haptics.notification({type:NotificationType.Success}));quiet(Haptics.impact({style:n>=40?ImpactStyle.Heavy:n>=20?ImpactStyle.Medium:ImpactStyle.Light}));},
  keep,
  async share({text,files}){try{if(files?.length){const b=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(files[0]);});const{uri}=await Filesystem.writeFile({path:files[0].name,data:b,directory:Directory.Cache});await Share.share({files:[uri]});}else await Share.share({text});}
    catch(e){if(/cancel/i.test(e?.message||''))throw Object.assign(new Error('cancelled'),{name:'AbortError'});throw e;}},
  get onSave(){return hook;},set onSave(f){hook=f;if(waiting){const w=waiting;waiting='';setTimeout(()=>f(w),1200);}}};
window.MUFFIN_APP=app;
(async()=>{
  await Promise.race([restore(),new Promise(r=>setTimeout(r,2500))]);seen();
  quiet(App.addListener('appUrlOpen',e=>open(e.url)));quiet(App.getLaunchUrl().then(e=>open(e?.url,true)));quiet(App.addListener('appStateChange',s=>{if(s.isActive)seen();else app.onAway?.();})); // away: also when the control centre or a call comes over the game, which the page does not notice
  quiet(App.getInfo().then(i=>{app.version=`${i.version} (${i.build})`;}));
  const s=document.createElement('script');s.type='module';s.textContent=document.getElementById('game').textContent;document.body.append(s);
})();
