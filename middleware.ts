import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "amigo_session";
const encoder = new TextEncoder();

function decodeBase64Url(value: string) {
  const normalized=value.replace(/-/g,"+").replace(/_/g,"/");
  const padded=normalized+"=".repeat((4-normalized.length%4)%4);
  return Uint8Array.from(atob(padded),c=>c.charCodeAt(0));
}
async function validSession(token: string | undefined, secret: string | undefined) {
  if(!token || !secret) return false;
  const parts=token.split(".");
  if(parts.length!==2) return false;
  try {
    const key=await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
    const signature=decodeBase64Url(parts[1]);
    const valid=await crypto.subtle.verify("HMAC",key,signature,encoder.encode(parts[0]));
    if(!valid) return false;
    const payload=JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    return payload.sub===process.env.AMIGO_ADMIN_USER && Number(payload.exp)>Math.floor(Date.now()/1000);
  } catch { return false; }
}

export async function middleware(request: NextRequest) {
  const {pathname}=request.nextUrl;
  if(pathname==="/login" || pathname.startsWith("/api/auth/") || pathname.startsWith("/_next/") || pathname==="/favicon.ico") return NextResponse.next();
  const ok=await validSession(request.cookies.get(COOKIE_NAME)?.value,process.env.AMIGO_AUTH_SECRET);
  if(ok) return NextResponse.next();
  if(pathname.startsWith("/api/")) return NextResponse.json({error:"Não autorizado."},{status:401});
  const url=request.nextUrl.clone(); url.pathname="/login"; url.search="";
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
