import LoginForm from "./login-form";

export const metadata = { title: "Entrar | Amigo", robots: { index: false, follow: false } };

export default function LoginPage() {
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#F3EBDD"}}>
    <section style={{width:"100%",maxWidth:420,background:"#fffaf1",border:"1px solid #d9cbb5",borderRadius:18,padding:32,boxShadow:"0 18px 50px #45332218"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28}}>
        <div style={{width:44,height:44,borderRadius:12,display:"grid",placeItems:"center",background:"#788064",color:"#fff",fontSize:22,fontWeight:700}}>A</div>
        <div><div style={{fontSize:22,fontWeight:700,color:"#493c31"}}>Amigo</div><div style={{fontSize:11,letterSpacing:2,color:"#788064"}}>ASSESSOR FINANCEIRO</div></div>
      </div>
      <h1 style={{fontFamily:"Georgia,serif",fontSize:30,color:"#493c31",margin:"0 0 8px"}}>Que bom ter você aqui.</h1>
      <p style={{color:"#75695c",margin:"0 0 24px",lineHeight:1.5}}>Entre com suas credenciais para acessar seu espaço financeiro.</p>
      <LoginForm />
      <p style={{fontSize:12,color:"#897e70",marginTop:24}}>Acesso restrito. Suas credenciais não são armazenadas no navegador.</p>
    </section>
  </main>;
}
