import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const COOKIE_NAME = "amigo_session";
const encoder = new TextEncoder();

function base64url(bytes: Uint8Array) {
  return Buffer.from(bytes).toString("base64url");
}
async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return base64url(new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(value))));
}
function safeEqual(a: string,b: string) {
  const aa=encoder.encode(a), bb=encoder.encode(b);
  if(aa.length!==bb.length) return false;
  let diff=0; for(let i=0;i<aa.length;i++) diff|=aa[i]^bb[i];
  return diff===0;
}
async function verifyPassword(password: string, encoded: string) {
  try {
    const data=Buffer.from(encoded,"base64");
    if(data.length!==48) return false;
    const salt=data.subarray(0,16), expected=data.subarray(16);
    const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
    const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:310000},key,256);
    return safeEqual(base64url(new Uint8Array(bits)),base64url(expected));
  } catch { return false; }
}

export async function POST(request: NextRequest) {
  const username=process.env.AMIGO_ADMIN_USER;
  const passwordHash=process.env.AMIGO_ADMIN_PASSWORD_HASH;
  const secret=process.env.AMIGO_AUTH_SECRET;
  if(!username || !passwordHash || !secret) return NextResponse.json({error:"Autenticação não configurada."},{status:503});
  let body: {username?:string;password?:string};
  try { body=await request.json(); } catch { return NextResponse.json({error:"Requisição inválida."},{status:400}); }
  const userOk=typeof body.username==="string" && safeEqual(body.username,username);
  const passOk=typeof body.password==="string" && body.password.length<=256 && await verifyPassword(body.password,passwordHash);
  if(!userOk || !passOk) return NextResponse.json({error:"Credenciais inválidas."},{status:401});
  const now=Math.floor(Date.now()/1000);
  const payload=base64url(encoder.encode(JSON.stringify({sub:username,iat:now,exp:now+60*60*12})));
  const signature=await sign(payload,secret);
  const response=NextResponse.json({ok:true});
  response.cookies.set(COOKIE_NAME,payload+"."+signature,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:60*60*12});
  return response;
}

export async function DELETE(request: NextRequest) {
  const response=NextResponse.json({ok:true});
  response.cookies.set(COOKIE_NAME,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:0});
  return response;
}
