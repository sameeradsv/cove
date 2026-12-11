(() => {
  "use strict";

  const avatars = [
    {id:"woman", name:"Mira", height:1.65, skin:"#b87959", shirt:"#63684d", pants:"#3c3f3c", hair:"#302620", style:"bun", outfit:"jacket", top:"#ded4be", shoes:"#dad4c6", build:.94, fit:.93},
    {id:"man", name:"Arun", height:1.76, skin:"#a76b4d", shirt:"#335c63", pants:"#363d49", hair:"#241f1d", style:"swept", outfit:"jacket", top:"#ddd9cf", shoes:"#c5c9c2", build:1.05, fit:1},
    {id:"nina", name:"Nina", height:1.60, skin:"#d59a7c", shirt:"#a45e4e", pants:"#455369", hair:"#60392d", style:"bob", outfit:"knit", top:"#e4b397", shoes:"#e4d9c6", build:.89, fit:1.25},
    {id:"dev", name:"Dev", height:1.82, skin:"#84523e", shirt:"#ab855b", pants:"#343f39", hair:"#211b1b", style:"crop", outfit:"jacket", top:"#333c37", shoes:"#c6bfb1", build:1.10, fit:1.10},
    {id:"leela", name:"Leela", height:1.70, skin:"#975e45", shirt:"#376864", pants:"#685647", hair:"#2c2321", style:"braid", outfit:"knit", top:"#7caaa0", shoes:"#e2d3be", build:.96, fit:.87},
    {id:"sam", name:"Sam", height:1.73, skin:"#c38865", shirt:"#64617e", pants:"#474d49", hair:"#46302a", style:"wave", outfit:"jacket", top:"#e3d9c7", shoes:"#d0c8ba", build:1.00, fit:1.15}
  ];
  const get = id => avatars.find(avatar => avatar.id === id) || avatars[0];
  const meshes = new WeakMap();

  function buildAvatar(avatar) {
    const mesh = [];
    const {skin,shirt,pants,hair,shoes,build,fit} = avatar;
    const pigments=new Map();
    function pigment(color){
      if(!pigments.has(color))pigments.set(color,[1,3,5].map(index=>parseInt(color.slice(index,index+2),16)));
      return pigments.get(color);
    }
    function surface(color,rings,sides=12) {
      const points=rings.map(([y,rx,rz,x=0,z=0])=>Array.from({length:sides},(_,i)=>{
        const angle=i*2*Math.PI/sides;
        return [x+Math.sin(angle)*rx,y,z+Math.cos(angle)*rz];
      }));
      for(let row=0;row<points.length-1;row++)for(let i=0;i<sides;i++){
        const j=(i+1)%sides;
        const vertices=[points[row][i],points[row][j],points[row+1][j],points[row+1][i]];
        const [a,b,c,d]=vertices;
        const vertical=c.map((value,index)=>(value+d[index]-a[index]-b[index])*.5);
        // Average both quad edges so tapered ends retain their outward normal.
        const edge=b.map((value,index)=>value-a[index]+c[index]-d[index]);
        const normal=[
          edge[1]*vertical[2]-edge[2]*vertical[1],
          edge[2]*vertical[0]-edge[0]*vertical[2],
          edge[0]*vertical[1]-edge[1]*vertical[0]
        ];
        const length=Math.hypot(...normal);
        if(length>.0000001)mesh.push({vertices,normal:normal.map(value=>value/length),rgb:pigment(typeof color==="function"?color(i,sides):color)});
      }
    }
    function oval(color,x,y,z,rx,ry,rz,sides=10){
      const angles=[-Math.PI/2,-.9,-.42,.05,.49,.96,Math.PI/2];
      surface(color,angles.map(angle=>[y+Math.sin(angle)*ry,Math.max(.0003,Math.cos(angle)*rx),Math.max(.0003,Math.cos(angle)*rz),x,z]),sides);
    }
    function detail(color,vertices){
      mesh.push({vertices,normal:[0,0,1],rgb:pigment(color)});
    }
    for(const side of [-1,1]){
      const x=side*.109*build, step=side*.043;
      const sole=[[.017,.065,.116,x,.047+step],[.033,.071,.121,x,.049+step],[.049,.068,.118,x,.049+step]];
      surface("#e2dbcd",sole);
      surface(shoes, [sole[2],[.077,.067,.117,x,.049+step],[.111,.059,.095,x,.039+step],[.139,.051,.057,x,step],[.149,.001,.001,x,step]]);
      surface(pants,[[.122,.057*fit,.054,x,step],[.183,.067*fit,.062,x,step],[.45,.075*fit,.073,x,step*.72],[.542,.086,.08,x,step*.55],[.771,.100*build,.100,x,0],[.906,.095*build,.092,x*.86,0]],14);
      for(const [y,z] of [[.108,.129],[.118,.114]]){
        detail("#f1eee6",[[x-.026,y,z+step],[x+.026,y+.001,z+step],[x+.024,y+.005,z+step],[x-.025,y+.004,z+step]]);
      }
      const arm=side*.205*build;
      oval(skin,arm+side*.043,.855,.041,.034,.060,.026);
      oval(skin,arm+side*.018,.863,.064,.013,.027,.013);
      surface(shirt,[[.918,.036,.041,arm+side*.043,.029],[.954,.043,.043,arm+side*.047,.015],[1.08,.048,.050,arm+side*.065,-.004],[1.23,.057,.060,arm+side*.046,-.005],[1.338,.066,.067,arm+side*.009,-.010],[1.410,.060,.062,arm-side*.013,-.008],[1.447,.021,.027,arm-side*.034,-.008]]);
      surface(avatar.top,[[.915,.035,.040,arm+side*.043,.029],[.929,.037,.041,arm+side*.044,.026]],10);
    }
    surface(pants,[[.785,.168*build,.096],[.869,.182*build,.109],[.96,.172*build,.101],[1,.151*build,.088]],16);
    const torso=(segment,sides)=>avatar.outfit==="jacket"&&(segment===0||segment===sides-1)?avatar.top:shirt;
    const hem=avatar.id==="leela"?.873:avatar.id==="nina"?.970:.909;
    surface(torso,[[hem,.158*build,.096],[hem+.036,.176*build,.104],[1.054,.168*build,.099],[1.219,.186*build,.109],[1.356,.205*build,.105],[1.411,.194*build,.093],[1.454,.126*build,.075],[1.474,.061,.054]],24);
    if(avatar.outfit==="knit"){
      surface(avatar.top,[[hem,.159*build,.097],[hem+.015,.170*build,.100]],20);
      surface(avatar.top,[[1.452,.092,.064],[1.473,.067,.056]],16);
    }
    oval(skin,0,1.476,-.003,.054,.077,.052);
    // Taper the jaw and give the forehead and back of the skull distinct profiles.
    surface(skin,[[1.495,.018,.035,0,.026],[1.516,.048,.055,0,.024],[1.548,.071,.070,0,.009],[1.588,.088,.087,0,.003],[1.632,.092,.085,0,.002],[1.671,.085,.079,0,-.005],[1.711,.063,.063,0,-.010],[1.732,.006,.010,0,-.012]],18);
    for(const side of [-1,1]){
      oval(skin,side*.087,1.584,-.001,.016,.027,.018,8);
      oval("#d6ad75",side*.095,1.561,.006,.006,.008,.006,8);
      detail("#403736",[[side*.020,1.609,.087],[side*.051,1.609,.075],[side*.048,1.601,.078],[side*.024,1.601,.088]]);
      detail(hair,[[side*.018,1.626,.088],[side*.051,1.628,.074],[side*.051,1.622,.076],[side*.018,1.621,.089]]);
    }
    oval(skin,0,1.589,.086,.017,.025,.021,10);
    detail("#75433d",[[-.019,1.555,.078],[.019,1.555,.078],[.010,1.551,.081],[-.010,1.551,.081]]);
    oval(hair,0,1.655,-.038,.096,.101,.064,14);
    const longHair=avatar.style==="bob"||avatar.style==="braid";
    for(const side of [-1,1]){
      if(longHair){
        surface(hair,[[1.478,.018,.023,side*.073,-.046],[1.52,.035,.041,side*.080,-.043],[1.612,.033,.052,side*.075,-.044],[1.679,.028,.045,side*.067,-.035],[1.72,.012,.022,side*.056,-.031]]);
      }else{
        oval(hair,side*.072,1.658,-.012,.030,.047,.051,10);
      }
    }
    const lift = {bun:.010,swept:.028,bob:.017,crop:.004,braid:.004,wave:.033}[avatar.style];
    oval(hair,-.011,1.695+lift,-.006,.087,.045+lift*.30,.084,16);
    if(avatar.style==="bun")oval(hair,0,1.749,-.072,.047,.041,.045,12);
    if(avatar.style==="braid")surface(hair,[[1.32,.009,.012,.086,-.107],[1.38,.023,.023,.075,-.113],[1.48,.029,.027,.057,-.093],[1.583,.029,.031,.029,-.090],[1.68,.026,.027,0,-.070]]);
    if(avatar.style==="wave"||avatar.style==="swept")oval(hair,-.040,1.704+lift,.022,.060,.047,.064,12);
    return mesh;
  }

  function appearance(ctx,avatar,angle) {
    if(!meshes.has(avatar))meshes.set(avatar,buildAvatar(avatar));
    const {width,height}=ctx.canvas;
    const scale=height*.46*avatar.height/1.73;
    const cos=Math.cos(angle),sin=Math.sin(angle), tilt=.13;
    const pitch=Math.sqrt(1-tilt*tilt);
    const shapes=[];
    for(const {vertices,normal,rgb} of meshes.get(avatar)){
      const [nx,ny,nz]=normal;
      const facing=(nx*sin+nz*cos)*pitch+ny*tilt;
      if(facing<=0)continue;
      let depth=0;
      const projected=vertices.map(([x,y,z])=>{
        const forward=x*sin+z*cos;
        depth+=forward*pitch+y*tilt;
        return [width/2+(x*cos-z*sin)*scale,height*.925-(y*pitch-forward*tilt)*scale];
      });
      const light=(-.38*(nx*cos-nz*sin)+.62*ny+.53*(nx*sin+nz*cos));
      const shade=.73+.24*Math.max(-.62,light)+.12*facing;
      const color="rgb("+rgb.map((channel,index)=>Math.min(255,Math.round(channel*shade+(index===0?9:7)))).join(" ")+")";
      shapes.push({projected,depth:depth/vertices.length,color});
    }
    ctx.clearRect(0,0,width,height);
    const floor=ctx.createRadialGradient(width/2,height*.928,2,width/2,height*.928,scale*.36);
    floor.addColorStop(0,"#28393340");floor.addColorStop(1,"#28393300");
    ctx.save();
    ctx.translate(width/2,height*.928);ctx.scale(1,.27);ctx.translate(-width/2,-height*.928);
    ctx.fillStyle=floor;ctx.fillRect(width/2-scale*.40,height*.928-scale*.4,scale*.8,scale*.8);
    ctx.restore();
    ctx.lineJoin="round";ctx.lineWidth=.65;
    for(const {projected,color} of shapes.sort((a,b)=>a.depth-b.depth)){
      ctx.beginPath();
      ctx.moveTo(...projected[0]);
      for(const point of projected.slice(1))ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle=ctx.strokeStyle=color;
      ctx.fill();ctx.stroke();
    }
  }

  class AvatarPicker extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const field = this.querySelector("input");
      const panel = this.attachShadow({mode:"open"});
      panel.innerHTML = `
        <style>
          :host{display:block;color:#253c31;font:14px/1.35 system-ui,sans-serif}
          .stage{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:14px;min-height:185px;background:radial-gradient(ellipse at 55% 35%,#f7f3e8 0%,#dedfd2 66%,#c8d1c5 100%)}
          canvas{display:block;max-width:100%;width:264px;height:206px;cursor:grab;touch-action:none;}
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
          <canvas width="528" height="412" tabindex="0" aria-label="Avatar preview. Drag or use arrow keys to rotate."></canvas>
          <button type="button" class="turn" aria-label="Rotate avatar left">↶</button>
          <button type="button" class="turn" aria-label="Rotate avatar right">↷</button>
        </div>
        <div class="choices" role="group" aria-label="Choose your avatar"></div>`;
      const canvas = panel.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const choices = panel.querySelector(".choices");
      let avatar = get(field.value);
      let angle=-.36, target=angle, pointer=null, frame=0;
      const reduced=matchMedia("(prefers-reduced-motion: reduce)");
      const draw=()=>{if(ctx)appearance(ctx,avatar,angle);};
      const queue=()=>{if(!frame)frame=requestAnimationFrame(tick);};
      function tick(){
        frame=0;
        const remaining=target-angle;
        angle=Math.abs(remaining)<.01||pointer!==null||reduced.matches?target:angle+remaining*.28;
        draw();
        if(angle!==target)queue();
      }
      const turn=amount=>{
        target+=amount;
        if(reduced.matches){angle=target;draw();return;}
        if(pointer===null){angle+=(target-angle)*.32;draw();}
        queue();
      };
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
      canvas.addEventListener("pointerdown",event=>{canvas.setPointerCapture(event.pointerId);pointer=event.clientX;target=angle;});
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
      capsule(x,y+size*.13,x-side*size*.09,y,size*.19,avatar.top);
      capsule(x,y+size*.10,x-side*size*.09,y-size*.018,size*.16,avatar.shoes);
    }
    for(const side of [-1,1]){
      const x=w/2+side*Math.min(w*.40,size*2.6);
      const y=h-size*(.17+Math.abs(walking)*.10)+walking*side*size*.09;
      capsule(x+side*size*.37,h+size*.12,x,y+size*.039,size*.18,avatar.shirt);
      capsule(x,y+size*.019,x-side*size*.012,y-size*.026,size*.133,avatar.top);
      capsule(x-side*size*.013,y-size*.024,x-side*size*.067,y-size*.099,size*.113,avatar.skin);
      capsule(x-side*size*.05,y-size*.057,x-side*size*.112,y-size*.062,size*.046,avatar.skin);
    }
  }

  window.CoveAvatars = {get,drawBody};
  customElements.define("cove-avatar-picker",AvatarPicker);
})();
