"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [username,setUsername] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});
      if (!response.ok) { setError("Usuário ou senha inválidos."); return; }
      router.replace("/");
      router.refresh();
    } catch { setError("Não foi possível entrar. Tente novamente."); }
    finally { setBusy(false); }
  }

  return <form onSubmit={submit} style={{display:"grid",gap:14}}>
    <label style={{display:"grid",gap:7,color:"#493c31",fontSize:14,fontWeight:600}}>Usuário
      <input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required style={fieldStyle}/>
    </label>
    <label style={{display:"grid",gap:7,color:"#493c31",fontSize:14,fontWeight:600}}>Senha
      <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required style={fieldStyle}/>
    </label>
    {error && <p role="alert" style={{margin:0,color:"#9b382f",fontSize:13}}>{error}</p>}
    <button disabled={busy} style={{marginTop:8,border:0,borderRadius:10,padding:"13px 16px",background:"#788064",color:"white",fontWeight:700,fontSize:15,cursor:"pointer",opacity:busy?.7:1}}>{busy?"Verificando…":"Entrar"}</button>
  </form>;
}

const fieldStyle: React.CSSProperties = {width:"100%",boxSizing:"border-box",border:"1px solid #d8cbb7",borderRadius:9,padding:"12px 13px",background:"#fff",color:"#332b25",fontSize:16,outlineColor:"#788064"};
