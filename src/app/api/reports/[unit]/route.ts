import {createDecipheriv} from "node:crypto";
import {getSessionFromCookies} from "@/lib/auth";

export const dynamic = "force-dynamic";
const names = ["umum","pkn","penilaian","lelang","kihi"];
const headers = {
  "Cache-Control":"private, no-store, max-age=0",
  "Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex, nofollow",
  "Cross-Origin-Resource-Policy":"same-origin",
  "Vary":"Cookie",
};
type Context = {params:Promise<{unit:string}>};
async function serve(request:Request, context:Context){
  const status = (code:number)=>new Response(null,{status:code,headers});
  const {unit}=await context.params;
  if(!names.includes(unit))return status(404);
  const site=request.headers.get("sec-fetch-site");
  if(site && site!=="same-origin")return status(403);
  const session=await getSessionFromCookies();
  if(!session)return status(401);
  if(session.role!=="admin" && session.role!==unit)return status(403);
  if(request.method==="GET" && request.headers.get("sec-fetch-dest")!=="iframe")return status(403);
  try{
    const bytes=Buffer.from(process.env["REPORT_"+unit.toUpperCase()]||"","base64url");
    const key=Buffer.from(process.env.REPORT_KEY||"","hex");
    const decipher=createDecipheriv("aes-256-gcm",key,bytes.subarray(0,12));
    decipher.setAAD(Buffer.from(unit));
    decipher.setAuthTag(bytes.subarray(-16));
    const url=Buffer.concat([decipher.update(bytes.subarray(12,-16)),decipher.final()]).toString();
    if(!/^https:\/\/app\.powerbi\.com\/view\?r=[A-Za-z0-9_+=/-]+$/.test(url)) return status(503);
    if(request.method==="HEAD")return new Response(null,{status:204,headers:{...headers,"X-Session-Exp":String(session.exp)}});
    return new Response(null,{status:302,headers:{...headers,Location:url}});
  }catch{return status(503)}
}
export {serve as HEAD, serve as GET};
