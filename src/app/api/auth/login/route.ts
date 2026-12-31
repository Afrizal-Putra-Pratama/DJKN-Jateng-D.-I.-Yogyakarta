import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, verifyPortalPin } from "@/lib/auth";
import { LoginRequestSchema } from "@/lib/schemas";

// One bucket per trusted source per worker. Do not trust client-supplied IPs on localhost.
const failures = new Map<string,{count:number;until:number}>();
const windowMs = 15 * 60_000;
const maxFailures = 5;
const reject = (error:string,status:number,retry?:number) =>
  NextResponse.json({error},{status,headers:{
    "Cache-Control":"no-store",...(retry ? {"Retry-After":String(retry)} : {})
  }});

export async function POST(request: Request) {
  const origin=request.headers.get("origin");
  const site=request.headers.get("sec-fetch-site");
  const host=request.headers.get("host");
  const allowedOrigin=!origin || origin==="https://"+host || origin==="http://"+host;
  if ((site && site!=="same-origin") || !allowedOrigin ||
      request.headers.get("content-type")?.split(";")[0].trim()!=="application/json"){
    return reject("Permintaan tidak valid.",403);
  }
  if(Number(request.headers.get("content-length"))>1024) return reject("Permintaan terlalu besar.",413);

  const body=await request.json().catch(()=>null);
  const key=process.env.VERCEL==="1" ? request.headers.get("x-real-ip") || "unknown" : "local";
  const now=Date.now();
  for(const [id,item] of failures) if(item.until<=now) failures.delete(id);
  if(!failures.has(key) && failures.size>=10000)return reject("Coba lagi nanti.",429,60);
  const slot=failures.get(key)??{count:0,until:now+windowMs};
  function locked(){
    const seconds=Math.max(1,Math.ceil((slot.until-now)/1000));
    return reject("Terlalu banyak PIN salah. Coba lagi dalam "+Math.ceil(seconds/60)+" menit.",429,seconds);
  }
  if(slot.count>=maxFailures)return locked();
  const parsed=LoginRequestSchema.safeParse(body);
  const result=parsed.success?verifyPortalPin(parsed.data.pin):null;
  if(!result?.ok){
    if(result?.status===500)return reject("Login belum tersedia.",503);
    slot.count++;
    if(slot.count===maxFailures)slot.until=now+windowMs;
    failures.set(key,slot);
    return slot.count>=maxFailures?locked():reject("PIN akses tidak sesuai.",401);
  }
  try{
    const {token,exp}=createSessionToken(result.role,result.label);
    const response=NextResponse.json({user:{role:result.role,label:result.label,exp}},
      {headers:{"Cache-Control":"private, no-store"}});
    response.cookies.set(SESSION_COOKIE_NAME,token,SESSION_COOKIE_OPTIONS);
    failures.delete(key);
    return response;
  }catch{
    return reject("Login belum tersedia.",503);
  }
}
