import { Link } from 'react-router-dom'

function Avatar({ name, size=40 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover'}}/>
}

const features = [
  { icon:'🎯', title:'Matching con IA', desc:'Nuestro algoritmo de IA analiza tu perfil y encuentra las personas con habilidades más complementarias a las tuyas.' },
  { icon:'♥', title:'Match mutuo', desc:'Solo conectas con personas que también te han dado like. Sin mensajes no deseados.' },
  { icon:'💬', title:'Chat en tiempo real', desc:'Habla con tus matches al instante gracias a WebSockets. Coordina tu intercambio de habilidades.' },
  { icon:'📱', title:'App móvil', desc:'Disponible también como app móvil nativa. Lleva tus matches contigo a todas partes.' },
]

const testimonials = [
  { name:'Maria', role:'Diseñadora UX', text:'Encontré a alguien que me enseña Java a cambio de clases de diseño. ¡Increíble!', score:100 },
  { name:'Carlos', role:'Desarrollador', text:'La IA me sugirió matches perfectos. En una semana ya estaba aprendiendo fotografía.', score:95 },
  { name:'Laura', role:'Profesora', text:'El chat en tiempo real hace todo muy fácil. La mejor plataforma de intercambio.', score:88 },
]

const skills = ['Java', 'Diseño UX', 'Python', 'Marketing', 'Fotografía', 'Inglés', 'React', 'Música', 'Cocina', 'Yoga']

export default function Landing() {
  return (
    <div style={{fontFamily:'system-ui, sans-serif', color:'#111'}}>

      <section style={{
        background:'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #4f46e5 100%)',
        padding:'80px 24px', textAlign:'center', position:'relative', overflow:'hidden'
      }}>
        <div style={{position:'absolute', top:0, left:0, right:0, bottom:0, opacity:0.1,
          backgroundImage:'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
          backgroundSize:'40px 40px'}}/>
        <div style={{position:'relative', maxWidth:640, margin:'0 auto'}}>
          <div style={{display:'inline-flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.15)',
            borderRadius:20, padding:'6px 16px', marginBottom:24, backdropFilter:'blur(10px)'}}>
            <span style={{fontSize:12, color:'rgba(255,255,255,0.9)', fontWeight:500}}>✨ Potenciado por IA · Groq LLaMA 3.3</span>
          </div>
          <h1 style={{fontSize:48, fontWeight:800, color:'white', margin:'0 0 16px', lineHeight:1.2}}>
            Intercambia habilidades.<br/>
            <span style={{color:'#fbbf24'}}>Crece juntos.</span>
          </h1>
          <p style={{fontSize:18, color:'rgba(255,255,255,0.85)', margin:'0 0 36px', lineHeight:1.6}}>
            SkillSwap conecta personas con habilidades complementarias usando inteligencia artificial.
            Enseña lo que sabes, aprende lo que quieres.
          </p>
          <div style={{display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap'}}>
            <Link to="/register" style={{
              padding:'14px 32px', background:'white', color:'#4f46e5',
              borderRadius:12, textDecoration:'none', fontWeight:700, fontSize:16,
              boxShadow:'0 4px 20px rgba(0,0,0,0.2)'
            }}>
              Empezar gratis →
            </Link>
            <Link to="/login" style={{
              padding:'14px 32px', background:'rgba(255,255,255,0.15)',
              color:'white', borderRadius:12, textDecoration:'none', fontWeight:600, fontSize:16,
              border:'1px solid rgba(255,255,255,0.3)', backdropFilter:'blur(10px)'
            }}>
              Iniciar sesión
            </Link>
          </div>
          <div style={{display:'flex', justifyContent:'center', gap:32, marginTop:48}}>
            {[['500+','Usuarios'],['1200+','Matches'],['98%','Satisfacción']].map(([n,l]) => (
              <div key={l} style={{textAlign:'center'}}>
                <div style={{fontSize:28, fontWeight:800, color:'white'}}>{n}</div>
                <div style={{fontSize:13, color:'rgba(255,255,255,0.7)'}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{padding:'24px', background:'#f9fafb', borderBottom:'1px solid #e5e7eb'}}>
        <div style={{maxWidth:800, margin:'0 auto', display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center'}}>
          {skills.map(s => (
            <span key={s} style={{padding:'8px 16px', background:'white', borderRadius:20,
              border:'1px solid #e5e7eb', fontSize:14, color:'#374151', fontWeight:500,
              boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
              {s}
            </span>
          ))}
        </div>
      </section>

      <section style={{padding:'80px 24px', maxWidth:900, margin:'0 auto'}}>
        <div style={{textAlign:'center', marginBottom:56}}>
          <h2 style={{fontSize:36, fontWeight:800, margin:'0 0 12px'}}>Todo lo que necesitas</h2>
          <p style={{color:'#6b7280', fontSize:16, margin:0}}>Una plataforma completa para el intercambio de conocimiento</p>
        </div>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:24}}>
          {features.map(f => (
            <div key={f.title} style={{background:'white', borderRadius:16, padding:28,
              border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.05)',
              transition:'transform 0.2s, box-shadow 0.2s'}}
              onMouseOver={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,0.1)' }}
              onMouseOut={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{fontSize:36, marginBottom:14}}>{f.icon}</div>
              <h3 style={{fontSize:17, fontWeight:700, margin:'0 0 8px'}}>{f.title}</h3>
              <p style={{color:'#6b7280', fontSize:14, margin:0, lineHeight:1.6}}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{background:'#f9fafb', padding:'80px 24px'}}>
        <div style={{maxWidth:900, margin:'0 auto'}}>
          <div style={{textAlign:'center', marginBottom:48}}>
            <h2 style={{fontSize:36, fontWeight:800, margin:'0 0 12px'}}>Lo que dicen nuestros usuarios</h2>
            <p style={{color:'#6b7280', fontSize:16, margin:0}}>Miles de personas ya intercambian habilidades</p>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:20}}>
            {testimonials.map(t => (
              <div key={t.name} style={{background:'white', borderRadius:16, padding:24,
                border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
                <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:16}}>
                  <Avatar name={t.name} size={44}/>
                  <div>
                    <div style={{fontWeight:600, fontSize:15}}>{t.name}</div>
                    <div style={{fontSize:12, color:'#6b7280'}}>{t.role}</div>
                  </div>
                  <div style={{marginLeft:'auto', background:'#ecfdf5', color:'#059669',
                    padding:'4px 10px', borderRadius:20, fontSize:13, fontWeight:700}}>
                    {t.score}/100
                  </div>
                </div>
                <p style={{color:'#374151', fontSize:14, margin:0, lineHeight:1.6, fontStyle:'italic'}}>
                  "{t.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{background:'linear-gradient(135deg, #4f46e5, #7c3aed)', padding:'80px 24px', textAlign:'center'}}>
        <div style={{maxWidth:560, margin:'0 auto'}}>
          <h2 style={{fontSize:36, fontWeight:800, color:'white', margin:'0 0 16px'}}>
            ¿Listo para intercambiar?
          </h2>
          <p style={{color:'rgba(255,255,255,0.85)', fontSize:16, margin:'0 0 32px'}}>
            Únete gratis y encuentra tu primer match en minutos
          </p>
          <Link to="/register" style={{
            display:'inline-block', padding:'16px 40px', background:'white',
            color:'#4f46e5', borderRadius:12, textDecoration:'none',
            fontWeight:700, fontSize:17, boxShadow:'0 4px 20px rgba(0,0,0,0.2)'
          }}>
            Crear cuenta gratis →
          </Link>
        </div>
      </section>

      <footer style={{background:'#111', padding:'32px 24px', textAlign:'center'}}>
        <div style={{display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginBottom:12}}>
          <div style={{width:28, height:28, background:'#4f46e5', borderRadius:8,
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:16}}>⚡</div>
          <span style={{color:'white', fontWeight:700, fontSize:16}}>SkillSwap</span>
        </div>
        <p style={{color:'#6b7280', fontSize:13, margin:0}}>
          Proyecto TFG DAM · CES Lope de Vega · 2025/2026
        </p>
      </footer>
    </div>
  )
}
