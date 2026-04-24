import { useEffect, useState } from 'react'
import { suggestMatches } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [decision, setDecision] = useState(null)
  const [connected, setConnected] = useState([])
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    suggestMatches(user.id).then(res => {
      setMatches(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const current = matches[index]

  const handleDecision = (type) => {
    setDecision(type)
    if (type === 'like') setConnected(prev => [...prev, current])
    setTimeout(() => {
      setDecision(null)
      setIndex(i => i + 1)
    }, 600)
  }

  const scoreColor = s => s >= 70 ? '#16a34a' : s >= 60 ? '#d97706' : '#6b7280'
  const scoreBg = s => s >= 70 ? '#dcfce7' : s >= 60 ? '#fef9c3' : '#f3f4f6'

  if (loading) return (
    <div style={{textAlign:'center', marginTop:100, color:'#6b7280'}}>
      <div style={{fontSize:32, marginBottom:12}}>⚡</div>
      Buscando tus mejores matches...
    </div>
  )

  if (index >= matches.length) return (
    <div style={{maxWidth:400, margin:'60px auto', padding:24, textAlign:'center'}}>
      <div style={{fontSize:48, marginBottom:16}}>🎉</div>
      <h2>¡Has visto todos los matches!</h2>
      <p style={{color:'#6b7280', marginBottom:24}}>
        Has conectado con {connected.length} persona{connected.length !== 1 ? 's' : ''}.
      </p>
      {connected.length > 0 && (
        <div style={{marginBottom:24}}>
          <h3 style={{fontSize:15, color:'#374151', marginBottom:12}}>Tus conexiones:</h3>
          {connected.map(c => (
            <div key={c.userId} style={{display:'flex', alignItems:'center', gap:12, padding:'10px 16px',
              border:'1px solid #e5e7eb', borderRadius:8, marginBottom:8}}>
              <div style={{width:36, height:36, borderRadius:'50%', background:'#ede9fe',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:700, color:'#4f46e5'}}>
                {c.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{fontWeight:500}}>{c.name}</span>
              <button onClick={() => navigate('/chat')}
                style={{marginLeft:'auto', padding:'4px 12px', background:'#4f46e5',
                  color:'white', border:'none', borderRadius:6, cursor:'pointer', fontSize:12}}>
                Chat
              </button>
            </div>
          ))}
        </div>
      )}
      <button onClick={() => { setIndex(0); setConnected([]) }}
        style={{padding:'10px 24px', background:'#4f46e5', color:'white',
          border:'none', borderRadius:8, cursor:'pointer', fontSize:15}}>
        Volver a empezar
      </button>
    </div>
  )

  return (
    <div style={{maxWidth:420, margin:'40px auto', padding:24, textAlign:'center'}}>
      <h2 style={{marginBottom:4}}>Tus matches</h2>
      <p style={{color:'#9ca3af', fontSize:13, marginBottom:24}}>
        {index + 1} / {matches.length}
      </p>

      <div style={{
        border:'1px solid #e5e7eb',
        borderRadius:20,
        padding:32,
        boxShadow:'0 8px 32px rgba(0,0,0,0.08)',
        background:'white',
        transform: decision === 'like' ? 'rotate(8deg) translateX(40px)' :
                   decision === 'pass' ? 'rotate(-8deg) translateX(-40px)' : 'none',
        opacity: decision ? 0.5 : 1,
        transition: 'all 0.4s ease',
        minHeight:320,
        display:'flex',
        flexDirection:'column',
        alignItems:'center',
        justifyContent:'center'
      }}>
        <div style={{width:80, height:80, borderRadius:'50%', background:'#ede9fe',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontWeight:700, color:'#4f46e5', fontSize:32, marginBottom:16}}>
          {current.name?.charAt(0).toUpperCase()}
        </div>

        <h3 style={{margin:'0 0 4px', fontSize:22}}>{current.name}</h3>
        <p style={{color:'#6b7280', margin:'0 0 8px', fontSize:14}}>{current.bio} · {current.location}</p>

        <div style={{display:'inline-block', padding:'4px 14px', borderRadius:20,
          background:scoreBg(current.compatibilityScore),
          color:scoreColor(current.compatibilityScore),
          fontWeight:700, fontSize:18, margin:'12px 0'}}>
          {current.compatibilityScore}/100
        </div>

        <p style={{color:'#374151', fontSize:13, fontStyle:'italic', margin:'8px 0 0',
          padding:'0 16px', lineHeight:1.6}}>
          "{current.explanation}"
        </p>
      </div>

      <div style={{display:'flex', justifyContent:'center', gap:24, marginTop:32}}>
        <button onClick={() => handleDecision('pass')}
          style={{width:64, height:64, borderRadius:'50%', border:'2px solid #fca5a5',
            background:'white', fontSize:28, cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.1)',
            transition:'transform 0.1s'}}
          onMouseOver={e => e.target.style.transform='scale(1.1)'}
          onMouseOut={e => e.target.style.transform='scale(1)'}>
          ✕
        </button>
        <button onClick={() => navigate('/chat')}
          style={{width:48, height:48, borderRadius:'50%', border:'2px solid #93c5fd',
            background:'white', fontSize:20, cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.1)',
            alignSelf:'center'}}
          title="Iniciar chat">
          💬
        </button>
        <button onClick={() => handleDecision('like')}
          style={{width:64, height:64, borderRadius:'50%', border:'2px solid #86efac',
            background:'white', fontSize:28, cursor:'pointer', boxShadow:'0 2px 8px rgba(0,0,0,0.1)',
            transition:'transform 0.1s'}}
          onMouseOver={e => e.target.style.transform='scale(1.1)'}
          onMouseOut={e => e.target.style.transform='scale(1)'}>
          ♥
        </button>
      </div>

      <p style={{color:'#d1d5db', fontSize:12, marginTop:16}}>
        ✕ pasar · 💬 chatear · ♥ conectar
      </p>
    </div>
  )
}
