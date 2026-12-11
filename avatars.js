(() => {
  "use strict";

  const avatars = [
    {id:"woman", name:"Mira", height:1.65, skin:"#b77a58", shirt:"#647952", pants:"#414653", hair:"#352a25", style:"bun"},
    {id:"man", name:"Arun", height:1.76, skin:"#9a5c40", shirt:"#537685", pants:"#333943", hair:"#261f1b", style:"short"},
    {id:"nina", name:"Nina", height:1.60, skin:"#e1a784", shirt:"#a35c49", pants:"#3d4c5b", hair:"#56382c", style:"bob"},
    {id:"dev", name:"Dev", height:1.82, skin:"#734332", shirt:"#8d765a", pants:"#384840", hair:"#211b1a", style:"short"},
    {id:"leela", name:"Leela", height:1.70, skin:"#8c543d", shirt:"#446d69", pants:"#4d4050", hair:"#302021", style:"bob"},
    {id:"sam", name:"Sam", height:1.73, skin:"#c68a69", shirt:"#686282", pants:"#42494c", hair:"#432c24", style:"bun"}
  ];
  const get = id => avatars.find(avatar => avatar.id === id) || avatars[0];
  const appearance = (ctx, avatar, angle) => {
    const width = ctx.canvas.width, height = ctx.canvas.height;
    const scale = height * .40 * avatar.height / 1.72;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const items = [];
    function project([x,y,z]) {
      const depth = x * sin + z * cos;
      return [width / 2 + (x*cos-z*sin)*scale, height*.91-(y+depth*.075)*scale, depth];
    }
    function limb(from, to, radius, color) {
      const a = project(from), b = project(to);
      items.push({a,b,radius:radius*scale,color,depth:(a[2]+b[2])/2});
    }
    for (const side of [-1,1]) {
      limb([side*.095,.87,0],[side*.105,.49,.01],.092,avatar.pants);
      limb([side*.105,.49,.01],[side*.113,.12,-.005],.067,avatar.pants);
      limb([side*.113,.079,-.033],[side*.113,.067,.105],.059,"#303537");
      limb([side*.218,1.405,0],[side*.261,1.126,.01],.063,avatar.shirt);
      limb([side*.261,1.126,.01],[side*.275,.925,.072],.044,avatar.skin);
      limb([side*.275,.925,.072],[side*.28,.861,.088],.042,avatar.skin);
    }
    limb([-.104,.952,0],[.104,.952,0],.107,avatar.pants);
    limb([0,1.05,0],[0,1.37,0],.177,avatar.shirt);
    limb([-.133,1.385,0],[.133,1.385,0],.115,avatar.shirt);
    limb([0,1.438,0],[0,1.55,0],.053,avatar.skin);
    limb([0,1.57,0],[0,1.71,.02],.106,avatar.skin);
    limb([0,1.72,-.035],[0,1.76,-.028],.113,avatar.hair);
    if (avatar.style === "bun") limb([0,1.76,-.14],[0,1.79,-.143],.065,avatar.hair);
    if (avatar.style === "bob") for (const side of [-1,1]) {
      limb([side*.082,1.65,-.048],[side*.085,1.51,-.050],.067,avatar.hair);
    }
    if (cos > .15) {
      for (const side of [-1,1]) limb([side*.039,1.664,.119],[side*.039,1.664,.119],.009,"#332821");
      limb([0,1.631,.115],[0,1.623,.146],.021,avatar.skin);
    }
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle="#365f402b";
    ctx.beginPath();
    ctx.ellipse(width/2,height*.925,scale*.30,scale*.069,0,0,Math.PI*2);
    ctx.fill();
    for (const {a,b,radius,color} of items.sort((l,r)=>l.depth-r.depth)) {
      const x=(a[0]+b[0])/2, y=(a[1]+b[1])/2;
      const shine=ctx.createRadialGradient(x-radius*.55,y-radius*.55,0,x,y,radius+Math.hypot(b[0]-a[0],b[1]-a[1])/2);
      shine.addColorStop(0,color);
      shine.addColorStop(.76,color);
      shine.addColorStop(1,color+"c9");
      ctx.strokeStyle=shine; ctx.lineWidth=radius*2; ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(b[0]+.001,b[1]);ctx.stroke();
    }
  };

  class AvatarPicker extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const field = this.querySelector("input");
      const panel = this.attachShadow({mode:"open"});
      panel.innerHTML = `
        <style>
          :host{display:block;color:#253c31;font:14px/1.35 system-ui,sans-serif}
          .stage{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:14px;min-height:140px;background:radial-gradient(ellipse at 50% 65%,#f9f8e9 0%,#dce9df 72%,#c9ded1)}
          canvas{display:block;max-width:100%;width:220px;height:172px;cursor:grab;touch-action:none;}
          canvas:active{cursor:grabbing}
          .turn{position:absolute;bottom:8px;border-radius:50%;width:44px;padding:0;font-size:19px}
          .turn:first-of-type{left:8px}.turn:last-of-type{right:8px}
          button{box-sizing:border-box;min-height:44px;cursor:pointer;border:1px solid #51765b65;background:#fafcf7;color:#254534;border-radius:9px;font:inherit;padding:6px 8px}
          button:focus-visible,canvas:focus-visible{outline:2px solid #235744;outline-offset:-3px}
          .choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:6px}
          .pick{display:grid;grid-template-columns:8px auto;gap:2px 5px;text-align:left;align-items:center;justify-content:start}
          .pick[aria-pressed=true]{background:#315941;color:white;border-color:#315941}
          i{display:block;width:7px;height:16px;background:var(--shirt);border-radius:3px;border:1px solid #ffffff60;grid-row:span 2}
          small{display:block;grid-column:2;font-size:11px}
        </style>
        <div class="stage">
          <canvas width="440" height="344" tabindex="0" aria-label="Avatar preview. Drag or use arrow keys to rotate."></canvas>
          <button type="button" class="turn" aria-label="Rotate avatar left">↶</button>
          <button type="button" class="turn" aria-label="Rotate avatar right">↷</button>
        </div>
        <div class="choices" role="group" aria-label="Choose your avatar"></div>`;
      const canvas = panel.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const choices = panel.querySelector(".choices");
      let avatar = get(field.value);
      let angle = -.28, pointer = null;
      const draw = () => { if (ctx) appearance(ctx,avatar,angle); };
      const turn = amount => { angle+=amount; draw(); };
      for (const option of avatars) {
        const button = document.createElement("button");
        button.type="button";button.className="pick";button.dataset.avatar=option.id;
        button.style.setProperty("--shirt",option.shirt);
        button.innerHTML="<i></i>"+option.name+"<small>"+option.height.toFixed(2)+" m</small>";
        button.setAttribute("aria-pressed",String(option===avatar));
        button.addEventListener("click",()=>{
          avatar=option; field.value=option.id;
          for (const choice of choices.children) choice.setAttribute("aria-pressed",String(choice===button));
          draw();
        });
        choices.append(button);
      }
      panel.querySelectorAll(".turn").forEach((button,index)=>button.addEventListener("click",()=>turn(index?Math.PI/6:-Math.PI/6)));
      canvas.addEventListener("pointerdown",event=>{canvas.setPointerCapture(event.pointerId);pointer=event.clientX;});
      canvas.addEventListener("pointermove",event=>{
        if(pointer===null)return;
        turn((event.clientX-pointer)*.02);
        pointer=event.clientX;
      });
      for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>{pointer=null;});
      canvas.addEventListener("keydown",event=>{
        if(!["ArrowLeft","ArrowRight"].includes(event.key))return;
        event.preventDefault();turn(event.key==="ArrowRight"?.38:-.38);
      });
      draw();
    }
  }

  function drawBody(canvas, avatar, pitch, stride) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=Math.min(window.devicePixelRatio||1,1.4);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const size=Math.min(w*.26,h*.37,128);
    const walking=Math.sin(stride);
    const feet=Math.max(0,Math.min(1,(pitch-.39)*2.5));
    function capsule(x1,y1,x2,y2,width,color){
      ctx.lineCap="round";ctx.lineWidth=width;ctx.strokeStyle=color;
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    if (feet>0) for(const side of [-1,1]){
      const x=w/2+side*size*.28, y=h+size*(.15-.98*feet)+walking*side*size*.09;
      capsule(x+side*size*.08,h+size*.12,x,y+size*.20,size*.25,avatar.pants);
      capsule(x,y+size*.13,x-side*size*.09,y,size*.19,"#303537");
    }
    for(const side of [-1,1]){
      const x=w/2+side*Math.min(w*.40,size*2.6);
      const y=h-size*(.17+Math.abs(walking)*.10)+walking*side*size*.09;
      capsule(x+side*size*.37,h+size*.12,x,y+size*.039,size*.18,avatar.shirt);
      capsule(x,y+size*.014,x-side*size*.065,y-size*.10,size*.12,avatar.skin);
    }
  }

  window.CoveAvatars = {get,drawBody};
  customElements.define("cove-avatar-picker",AvatarPicker);
})();
