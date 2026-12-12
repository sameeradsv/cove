
import { createServer } from "node:http";
import { readFile, mkdir, rename, writeFile } from "node:fs/promises";
import { randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { homedir } from "node:os";
import { join } from "node:path";

const derive = promisify(scrypt);
const port = Number(process.env.COVE_PORT || 4180);
const bind = process.env.COVE_BIND || "127.0.0.1";
const publishedOrigin = process.env.COVE_ORIGIN ? new URL(process.env.COVE_ORIGIN).origin : "";
const dataDir = process.env.COVE_DATA_DIR || join(homedir(), ".cove");
const password = process.env.COVE_ADMIN_PASSWORD;
if (!password || password.length < 12) throw new Error("Set COVE_ADMIN_PASSWORD to at least 12 characters.");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("COVE_PORT must be a valid port.");
if (!publishedOrigin && !["127.0.0.1","::1","localhost"].includes(bind)) throw new Error("Set an HTTPS COVE_ORIGIN before binding outside loopback.");
if (publishedOrigin && !publishedOrigin.startsWith("https://")) throw new Error("COVE_ORIGIN must use HTTPS.");

const salt = randomBytes(32);
const passwordHash = scryptSync(password,salt,64);
delete process.env.COVE_ADMIN_PASSWORD;
const viewer = await readFile(new URL("./index.html",import.meta.url),"utf8");
const balconyImage = await readFile(new URL("./balcony-skyline.jpg",import.meta.url));
const avatarIds = new Set(["woman","man"]);
const file = join(dataDir,"design.json");
const sessions = new Map();
const attempts = new Map();
const maxAge = 8 * 60 * 60;
const here = new Set([`http://localhost:${port}`,`http://127.0.0.1:${port}`,`http://[::1]:${port}`]);
const blank = {revision:0,palettes:{},platforms:{},furniture:{},patterns:{}};
const roomIds = new Set(["","room-main-bedroom","room-guest-bedroom","room-kids-bedroom","room-living-dining","room-drawing","room-kitchen","room-pantry","room-utility","room-puja-room","room-balcony","room-main-bath","room-guest-bath","room-kids-bath"]);
const palettes = new Set(["paper","sand","mist","original"]);
const platformAreas = new Set(["room-kitchen","room-pantry","room-utility"]);
const stones = new Set(["granite-light","granite-dark","quartz-ivory","quartz-sage"]);
const furnitureKeys = new Set(["dining-set","balcony-set","living-tv","crockery"]);
const wardrobeKeys = new Set(["master","master-shelves","kids","guest","guest-main"]);
const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const entriesValid = (record,check) => isRecord(record) && Object.entries(record).every(([key,value])=>check(key,value));

function validDesign(design) {
  return isRecord(design) &&
    entriesValid(design.palettes,(area,current)=>roomIds.has(area)&&isRecord(current)&&palettes.has(current.palette)&&
      entriesValid(current.variants,(name,picks)=>palettes.has(name)&&name!=="original"&&Array.isArray(picks)&&picks.length===6&&
        picks.every((index,role)=>Number.isInteger(index)&&index>=0&&index<=(role===5?3:2)))) &&
    entriesValid(design.platforms,(area,stone)=>platformAreas.has(area)&&stones.has(stone)) &&
    entriesValid(design.furniture,(key,settings)=>furnitureKeys.has(key)&&isRecord(settings)&&
      [settings.x,settings.z].every(value=>Number.isFinite(value)&&Math.abs(value)<=.6)&&
      ["original","square","rounded"].includes(settings.shape)) &&
    entriesValid(design.patterns,(key,pattern)=>wardrobeKeys.has(key)&&[1,2,3].includes(pattern));
}

let design=blank;
try {
  const stored=JSON.parse(await readFile(file,"utf8"));
  if (!validDesign(stored)||!Number.isSafeInteger(stored.revision)||stored.revision<0) throw new Error("The design file is invalid.");
  design=stored;
} catch (error) {
  if (error.code!=="ENOENT") throw error;
}
let writes=Promise.resolve();
const htmlSafe = value => String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const safeJson = value => JSON.stringify(value).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026");
function send(response,status,type,body) {
  response.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","X-Frame-Options":"DENY"});
  response.end(body);
}
function json(response,status,body){
  send(response,status,"application/json; charset=utf-8",JSON.stringify(body));
}
function redirect(response,cookie){
  response.writeHead(303,{Location:"/","Set-Cookie":cookie,"Cache-Control":"no-store"});
  response.end();
}
function cookie(value,age){
  return `cove_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${publishedOrigin?"; Secure":""}`;
}
function session(request){
  const token=request.headers.cookie?.match(/(?:^|;\s*)cove_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  const now=Date.now();
  const current=sessions.get(token);
  if (!current || current.expires<=now) {
    if (token) sessions.delete(token);
    return null;
  }
  return {token, ...current};
}
function originFor(request){
  if (publishedOrigin)return publishedOrigin;
  const origin="http://"+request.headers.host;
  return here.has(origin)?origin:"";
}
function validWrite(request,origin){
  if (!origin||request.headers["sec-fetch-site"]==="cross-site") return false;
  return request.headers.origin===undefined || request.headers.origin===origin;
}
async function body(request) {
  const chunks=[];
  let size=0;
  for await (const chunk of request) {
    size+=chunk.length;
    if (size>40000) throw Object.assign(new Error("Request is too large."),{status:413});
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}
function loginPage(message=""){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cove · Enter T11 2707</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:18px;font:16px/1.45 system-ui,sans-serif;color:#243932;background:radial-gradient(at 68% 25%,#f4f0e4,#c5d6cd 75%)}
main{width:min(100%,420px);padding:22px 24px;border:1px solid #59766540;border-radius:16px;background:#f9fbf4e6;box-shadow:0 12px 40px #31534920}h1{font-size:26px;margin:0 0 16px}h2{font-size:16px;margin:0}form{display:grid;gap:8px;margin:12px 0 18px}label,input,select,button{font:inherit}input,select,button{min-height:44px;width:100%;padding:6px 12px;border:1px solid #68867877;border-radius:8px;color:inherit;background:#fff}button{background:#305846;color:#fff;border:0;cursor:pointer}summary{padding:8px 0;cursor:pointer}.error{color:#8f3028}p{margin:6px 0}

  .eye-height {min-width:0;margin:0;padding:0;border:0;display:grid;grid-template-columns:1fr 1fr;gap:6px;}
  .eye-height legend {font-weight:650;margin-bottom:5px;}
  .eye-height label {position:relative;display:grid;grid-template-columns:1fr;place-content:center;min-height:44px;gap:0;border:1px solid #64816f85;border-radius:9px;padding:6px 12px;cursor:pointer;background:#f9fcf6;}
  .eye-height label:has(input:checked) {background:#315941;color:white;border-color:#315941;}
  .eye-height label:has(input:focus-visible) {outline:2px solid #628362;outline-offset:2px;}
  .eye-height input[type=radio] {position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;margin:0;}
  .eye-height small {font-size:11px;}
</style><main><h1>T11 2707</h1>${message?`<p class="error" role="alert">${htmlSafe(message)}</p>`:""}
<h2>Enter as a visitor</h2><form method="post" action="/sign-in"><input name="role" type="hidden" value="visitor">
<label for="visitor">Username</label><input id="visitor" name="name" maxlength="32" autocomplete="username" required>
<fieldset class="eye-height"><legend>Eye height</legend>
      <label><input type="radio" name="avatar" value="woman" checked>Woman<small>1.55 m</small></label>
      <label><input type="radio" name="avatar" value="man">Man<small>1.66 m</small></label>
</fieldset>
<button>Open Cove</button></form>
<details${message?" open":""}><summary>Admin sign-in</summary><form method="post" action="/sign-in">
<input name="role" type="hidden" value="admin"><label for="admin">Username</label><input id="admin" name="name" value="admin" autocomplete="username" required>
<label for="password">Password</label><input id="password" type="password" name="password" maxlength="256" autocomplete="current-password" required>
<fieldset class="eye-height"><legend>Eye height</legend>
      <label><input type="radio" name="avatar" value="woman" checked>Woman<small>1.55 m</small></label>
      <label><input type="radio" name="avatar" value="man">Man<small>1.66 m</small></label>
</fieldset><button>Sign in as admin</button>
</form></details></main></html>`;
}

const application = createServer(async (request,response)=>{
  const origin=originFor(request);
  if(!origin){send(response,421,"text/plain","Unknown host.");return;}
  try {
    const {pathname}=new URL(request.url,origin);
    const method=request.method;
    const current=session(request);
    if(method==="GET" && pathname==="/balcony-skyline.jpg"){
      send(response,200,"image/jpeg",balconyImage);return;
    }
    if(method==="GET" && (pathname==="/"||pathname==="/index.html")){
      if(!current){send(response,200,"text/html; charset=utf-8",loginPage());return;}
      const profile={name:current.name,avatar:current.avatar,role:current.role,design};
      send(response,200,"text/html; charset=utf-8",viewer.replace('<script id="cove-session" type="application/json">null</script>',
        ()=>'<script id="cove-session" type="application/json">'+safeJson(profile)+'</script>'));
      return;
    }
    if(method==="GET" && pathname==="/api/design"){
      if(!current){json(response,401,{error:"Sign in first."});return;}
      json(response,200,{design});return;
    }
    if(method==="POST" || method==="PUT"){
      if(!validWrite(request,origin)){json(response,403,{error:"Request origin is not allowed."});return;}
    }
    if(method==="POST" && pathname==="/sign-in"){
      const parameters=new URLSearchParams(await body(request));
      const name=parameters.get("name")?.trim()||"";
      const role=parameters.get("role")==="admin"?"admin":"visitor";
      const requestedAvatar=parameters.get("avatar");
      const avatar=avatarIds.has(requestedAvatar)?requestedAvatar:"woman";
      if(name.length<1 || name.length>32 || /[\u0000-\u001f\u007f]/.test(name)){
        send(response,400,"text/html; charset=utf-8",loginPage("Use a username from 1 to 32 characters."));return;
      }
      if(role==="admin"){
        const candidate=parameters.get("password")||"";
        const address=request.socket.remoteAddress||"local";
        const now=Date.now();
        for(const [host,attempt] of attempts)if(attempt.until<=now)attempts.delete(host);
        const bucket=attempts.get(address)||{count:0,until:now+60000};
        if(bucket.count>=6){send(response,429,"text/html; charset=utf-8",loginPage("Too many admin attempts. Try again in a minute."));return;}
        bucket.count++;
        attempts.set(address,bucket);
        const value=await derive(candidate.slice(0,256),salt,64);
        if(candidate.length>256 || name!=="admin" || !timingSafeEqual(passwordHash,value)){
          send(response,401,"text/html; charset=utf-8",loginPage("Admin username or password is incorrect."));return;
        }
        attempts.delete(address);
      }
      for(const [key,value] of sessions)if(value.expires<=Date.now())sessions.delete(key);
      if(sessions.size>=2000){send(response,503,"text/plain","Too many active sessions.");return;}
      if(current)sessions.delete(current.token);
      const token=randomBytes(32).toString("hex");
      sessions.set(token,{name,avatar,role,expires:Date.now()+maxAge*1000});
      redirect(response,cookie(token,maxAge));return;
    }
    if(method==="POST" && pathname==="/sign-out"){
      if(current)sessions.delete(current.token);
      redirect(response,cookie("",0));return;
    }
    if(method==="PUT" && pathname==="/api/design"){
      if(current?.role!=="admin"){json(response,403,{error:"Only the admin can publish a design."});return;}
      const update=JSON.parse(await body(request));
      if(!validDesign(update?.design)||!Number.isSafeInteger(update?.baseRevision)){
        json(response,400,{error:"Invalid design settings."});return;
      }
      const job=writes.then(async ()=>{
        if(update.baseRevision!==design.revision)return null;
        const next={revision:design.revision+1,palettes:update.design.palettes,platforms:update.design.platforms,furniture:update.design.furniture,patterns:update.design.patterns};
        await mkdir(dataDir,{recursive:true,mode:0o700});
        const draft=file+".tmp";
        await writeFile(draft,JSON.stringify(next,null,2)+"\n",{mode:0o600});
        await rename(draft,file);
        design=next;
        return design;
      });
      writes=job.catch(()=>{});
      const next=await job;
      if(!next){json(response,409,{error:"The published design changed. Reload before saving again."});return;}
      json(response,200,{design:next});return;
    }
    send(response,404,"text/plain; charset=utf-8","Not found.");
  } catch(error) {
    if (error instanceof SyntaxError){json(response,400,{error:"Invalid JSON."});return;}
    if (error.status===413){json(response,413,{error:error.message});return;}
    console.error("Cove request failed:",error.code||error.name);
    json(response,500,{error:"Cove could not complete the request."});
  }
});
application.requestTimeout=15000;
application.headersTimeout=10000;
application.listen(port,bind,()=>console.log("Cove authentication is ready at "+(publishedOrigin||`http://localhost:${port}/`)));
