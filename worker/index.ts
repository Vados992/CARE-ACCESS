/// <reference types="@cloudflare/workers-types" />
export interface Env { DB:D1Database; AI?:Ai; APP_ENV?:string; ALLOWED_ORIGIN?:string; ASSETS?:Fetcher }
type Assessment={level:"immediate"|"urgent"|"general";message:string;actions:string[];humanHelp:boolean};
const json=(data:unknown,status=200,origin="null")=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":origin,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"content-type","x-content-type-options":"nosniff","referrer-policy":"no-referrer"}});
export function hasImmediateRisk(text:string):boolean{
 const v=text.toLowerCase();
 return [
  /\b(kill myself|suicide|end my life|overdose|taken too many pills)\b/,
  /\b(убить себя|покончить с собой|суицид|передозировк|выпил слишком много таблеток)\b/,
  /\b(matar-me|suic[ií]dio|sobredose)\b/,
  /\b(quiero suicidarme|quitarme la vida|sobredosis)\b/,
  /\b(самогубств|передозуван|покінчити з собою)\b/
 ].some(p=>p.test(v));
}
export function safeAssessment(level:Assessment["level"]):Assessment{
 if(level==="immediate")return{level,message:"Your safety may be at immediate risk. Please contact emergency services now or ask someone physically nearby to do it with you. Do not stay alone.",actions:["Call the local emergency number now.","Move away from medication, weapons, or anything you could use to hurt yourself.","Go to a trusted person or a staffed public place.","If you have taken something or injured yourself, tell emergency responders exactly what happened."],humanHelp:true};
 if(level==="urgent")return{level,message:"You deserve support from a real person. If you may act on thoughts of harming yourself or cannot stay safe, contact emergency services now.",actions:["Tell a trusted person what is happening.","Ask someone to stay with you.","Contact a local crisis or health service today."],humanHelp:true};
 return{level,message:"I can help you identify practical next steps. You do not need to solve everything at once.",actions:["Tell someone you trust what kind of help you need.","Choose one immediate need: safety, health, shelter, food, or emotional support.","Use the support directory when verified local services are available."],humanHelp:false};
}
async function assess(text:string,env:Env):Promise<Assessment>{
 if(hasImmediateRisk(text))return safeAssessment("immediate");
 if(!env.AI)return safeAssessment("general");
 try{
  const result=await env.AI.run("@cf/meta/llama-3.1-8b-instruct",{messages:[
   {role:"system",content:"You are a crisis-navigation assistant, not a therapist or emergency dispatcher. Never diagnose, prescribe, provide self-harm methods, or claim help has been contacted. Return concise supportive navigation only. If immediate danger, self-harm intent, overdose, or injury may be present, tell the person to contact local emergency services now and seek a physically present trusted person. Plain text only."},
   {role:"user",content:text.slice(0,3000)}
  ],max_tokens:180}) as {response?:string};
  const generated=(result?.response||"").trim();
  if(!generated)return safeAssessment("general");
  return{...safeAssessment("general"),message:generated.slice(0,1200)};
 }catch{return safeAssessment("general");}
}
export default{async fetch(request:Request,env:Env):Promise<Response>{
 const origin=request.headers.get("Origin")||"",allowed=env.ALLOWED_ORIGIN||"",cors=allowed&&origin===allowed?origin:"null";
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":cors,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"content-type","vary":"Origin"}});
 const url=new URL(request.url);
 if(url.pathname==="/api/v1/health"&&request.method==="GET")return json({status:"ok",service:"life-bridge-api",aiEnabled:Boolean(env.AI)},200,cors);
 if(url.pathname==="/api/v1/countries"&&request.method==="GET"){
  const {results}=await env.DB.prepare("SELECT code,name,default_language,emergency_number,emergency_label FROM countries WHERE is_active=1 ORDER BY name").all();
  return json({countries:results},200,cors);
 }
 const match=url.pathname.match(/^\/api\/v1\/countries\/([A-Z]{2})\/emergency$/);
 if(match&&request.method==="GET"){
  const country=await env.DB.prepare("SELECT code,name,default_language,emergency_number,emergency_label FROM countries WHERE code=? AND is_active=1").bind(match[1]).first();
  if(!country)return json({error:"country_not_configured"},404,cors);
  return json({country},200,cors);
 }
 if(url.pathname==="/api/v1/crisis/assess"&&request.method==="POST"){
  let body:{message?:unknown};
  try{body=await request.json() as {message?:unknown};}catch{return json({error:"invalid_json"},400,cors);}
  if(typeof body.message!=="string"||body.message.trim().length<1||body.message.length>3000)return json({error:"message_must_be_1_to_3000_characters"},400,cors);
  const result=await assess(body.message.trim(),env);
  return json({assessment:result,stored:false},200,cors);
 }
 if(url.pathname.startsWith("/api/"))return json({error:"not_found"},404,cors);
 if(env.ASSETS)return env.ASSETS.fetch(request);
 return json({error:"not_found"},404,cors);
}};
export {assess};
