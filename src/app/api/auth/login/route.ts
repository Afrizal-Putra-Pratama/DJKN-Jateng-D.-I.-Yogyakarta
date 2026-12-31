import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS } from "@/lib/auth";
import { UserRoleSchema } from "@/lib/schemas";

const origin=process.env.VERCEL ? "https://djkn-jateng-diy.vercel.app" : "http://127.0.0.1:3210";
const issuer=process.env.VERCEL ? "https://dashboardup-beta.vercel.app" : "http://127.0.0.1:3211";
const cookie="kanwil_login";
const options={...SESSION_COOKIE_OPTIONS,sameSite:"lax" as const,path:"/api/auth/login"};
const headers={"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"};

export async function POST(req:NextRequest){
  const unit=req.nextUrl.searchParams.get("unit") || "";
  if(req.headers.get("origin")!==origin || !["umum","pkn","kihi","lelang","penilaian"].includes(unit))
    return new Response(null,{status:403});
  const verifier=randomBytes(32).toString("base64url");
  const response=NextResponse.json({challenge:createHash("sha256").update(verifier).digest("base64url")},{headers});
  response.cookies.set(cookie,verifier+"."+unit+(req.nextUrl.searchParams.has("tab")?".tab":""),{...options,maxAge:120});
  return response;
}

export async function GET(req:NextRequest){
  const [verifier,unit,tab]=(req.cookies.get(cookie)?.value || "").split(".");
  if(!verifier || !unit)return NextResponse.redirect(origin+"/#dashboard",{status:303,headers});
  const target=new URL("/",origin);
  target.searchParams.set(tab==="tab"?"laporan":"buka",unit);
  target.hash="dashboard";
  function finish(error?:string){
    if(error)target.searchParams.set("error",error);
    const response=NextResponse.redirect(target,{status:303,headers});
    response.cookies.set(cookie,"",{...options,maxAge:0});
    return response;
  }
  const code=req.nextUrl.searchParams.get("code");
  const error=req.nextUrl.searchParams.get("error");
  if(!code)return finish(error==="pin" || error==="locked"?error:"sso");
  try{
    const res=await fetch(issuer+"/api/kanwil",{method:"POST",cache:"no-store",redirect:"error",
      headers:{"Content-Type":"application/json"},body:JSON.stringify({code,verifier}),signal:AbortSignal.timeout(10000)});
    if(!res.ok)return finish("sso");
    const {role,label,exp}=await res.json();
    const remaining=exp-Math.floor(Date.now()/1000);
    if(!UserRoleSchema.safeParse(role).success || typeof label!=="string" ||
       !Number.isSafeInteger(exp) || remaining<=0 || remaining>1800)return finish("sso");
    const {token}=createSessionToken(role,label,exp);
    const response=finish();
    response.cookies.set(SESSION_COOKIE_NAME,token,{...SESSION_COOKIE_OPTIONS,maxAge:remaining});
    return response;
  }catch{return finish("sso")}
}
