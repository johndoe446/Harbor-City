'use strict';
const input19={dead:.16,sensitivity:1,invert:false,flash:true,contrast:false,large:false};
let padButtons19=[],padState19=null;
function axis19(n){
 const d=input19.dead;
 return Math.sign(n)*clamp((Math.abs(n)-d)/(1-d),0,1)
}
function view19(){
 if(scene||interior||modalMode==='photo')return;
 aerial16=!aerial16;auto16=false;cameraMode='THIRD';updateVisualHUD()
}
function preference19(){
 for(const [k,v] of [['large19',input19.large],['contrast19',input19.contrast]])document.body.classList[v?'add':'remove'](k)
}
function options19(out){
 const cfg=[
 ['sensitivity','Look sensitivity',[.6,1,1.4,2]],
 ['dead','Stick dead zone',[.08,.16,.24,.32]],
 ['invert','Invert vertical look'],['flash','Lightning flash'],['contrast','High contrast'],['large','Larger HUD text']];
 out.innerHTML='<h2>Controls &amp; access</h2><p>Controller · Left stick moves, right stick looks. A runs or brakes, X interacts, Y enters a car. Triggers drive. D-pad navigates menus. Press T for overhead view.</p>'+
 cfg.map(([k,title,v])=>panelButton('opt'+k,title+' · '+(v?input19[k]:input19[k]?'On':'Off'))).join('')+
 panelButton('view19',aerial16?'Use 3D view':'Use overhead view')+panelButton('done19','Return to game');
 for(const [k,title,v] of cfg)$('opt'+k).onclick=()=>{
  input19[k]=v?v[(v.indexOf(input19[k])+1)%v.length]:!input19[k];
  preference19();try{localStorage.setItem('hc-access19',JSON.stringify(input19))}catch{notify('Settings apply to this session only')}
  options19(out);$('opt'+k).focus?.()
 };
 $('done19').onclick=closePanel;
 $('view19').onclick=()=>{if(interior)return notify('Leave the legacy room to change view');view19();closePanel()}
}
function bind19(){
 try{let s=JSON.parse(localStorage.getItem('hc-access19'));if(s)for(const k of Object.keys(input19))if(typeof s[k]===typeof input19[k])input19[k]=s[k]}catch{}
 input19.dead=clamp(input19.dead,.06,.4);input19.sensitivity=clamp(input19.sensitivity,.4,2);
 preference19();
 // Clear stale movement when a page is suspended. An online world continues.
 document.addEventListener?.('visibilitychange',()=>{
  if(document.hidden){keys={};stick={x:0,y:0};padState19=null;simAcc=0;frameCount=frameTime=0}
  last=performance.now()
 })
}
function pad19(dt){
 let pad;
 try{if(typeof navigator!=='undefined')pad=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected&&g.mapping==='standard')}catch{}
 padState19=null;
 if(!pad||document.hidden||pad.axes.length<4){padButtons19=[];return}
 const down=pad.buttons.map(b=>b.pressed);const previous=padButtons19;
 padButtons19=down;
 const pressed=i=>down[i]&&!previous[i];
 if(scene){if(pressed(0))advanceScene();else if(pressed(1))endScene();return}
 if(paused||!playing){
  if((pressed(1)||pressed(9))&&modalMode){closePanel();return}
  const dialog=$('lobby19').open;
  if(dialog&&pressed(1))return $('lobby19').close();
  if(pressed(12)||pressed(13)||pressed(14)||pressed(15)||pressed(0)){
   const list=Array.from(document.querySelectorAll((dialog?'#lobby19':playing?'#modal':'#intro')+' :is(button,select,input)')).filter(e=>!e.disabled&&e.getClientRects().length);
   if(!list.length)return;
   const i=list.indexOf(document.activeElement);
   if(pressed(0)&&i>=0)return list[i].click();
   list[i<0?0:(i+list.length+(pressed(12)||pressed(14)?-1:1))%list.length].focus()
  }
  return
 }
 const [x,y,u,v]=pad.axes.map(axis19);
 const gas=(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0);
 padState19={up:p.car&&Math.abs(gas)>.03?gas:-y,left:-x,run:down[0]};
 if(u||v){
  camYaw-=u*dt*2.45*input19.sensitivity;
  camPitch=clamp(camPitch+v*dt*input19.sensitivity*(input19.invert?-1:1),-.17,.68);yawTouched=elapsed
 }
 if(pressed(9))openPanel('pause');
 else if(pressed(8))openPanel('map');
 else if(pressed(2))online19?useCrew19():interact();
 else if(pressed(3))online19?intent19('ride'):enterExit();
 else if(pressed(4))switchCamera();
 else if(pressed(5))openPanel('phone');
 else if(pressed(1))online19?intent19('wave'):action();
 else if(pressed(12))view19()
}
