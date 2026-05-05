import { useEffect, useState } from 'react'
import { suggestMatches } from '../services/api'
import { useNavigate } from 'react-router-dom'

function Avatar({ name, size=64 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover'}}/>
}

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [decision, setDecision] = useState(null)
  const [connected, setConnected] = useState([])
  const [matchAlert, setMatchAlert] = useState('')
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

  const handleDecision = async (type) => {
    setDecision(type)
    if (type === 'like') {
      try {
        const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
        const res = await fetch(`${API}/likes/${user.id}/like/${current.userId}`, { method: 'POST' })
        const data = await res.json()
        if (data.match) {
          setConnected(prev => [...prev, {...current, isMatch: true}])
          setMatchAlert(data.message)
          setTimeout(() => setMatchAlert(''), 3000)
        }
      } catch(e) {
        setConnected(prev => [...prev, current])
      }
    } else {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
      fetch(`${API}/likes/${user.id}/pass/${current.userId}`, { method: 'POST' }).catch(() => {})
    }
    setTimeout(() => { setDecision(null); setIndex(i => i + 1) }, 500)
  }

  const scoreColor = s => s >= 70 ? '#059669' : s >= 50 ? '#d97706' : '#6b7280'
  const scoreBg = s => s >= 70 ? '#ecfdf5' : s >= 50 ? '#fffbeb' : '#f3f4f6'
  const scoreBorder = s => s >= 70 ? '#a7f3d0' : s >= 50 ? '#fde68a' : '#e5e7eb'

  if (loading) return (
    <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      minHeight:'60vh', gap:16, color:'#6b7280'}}>
      <div style={{width:48, height:48, border:'3px solid #e5e7eb', borderTopColor:'#4f46e5',
        borderRadius:'50%', animation:'spin 0.8s linear infinite'}}/>
      <p style={{margin:0}}>Buscando tus mejores matches con IA...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (index >= matches.length) return (
    <div style={{maxWidth:420, margin:'60px auto', padding:24, textAlign:'center'}}>
      <div style={{fontSize:56, marginBottom:16}}>🎉</div>
      <h2 style={{fontSize:22, fontWeight:700, margin:'0 0 8px'}}>¡Has visto todos los matches!</h2>
      <p style={{color:'#6b7280', marginBottom:28, fontSize:14}}>
        {connected.length > 0
          ? `¡Tienes ${connected.length} match${connected.length !== 1 ? 'es' : ''} mutuo${connected.length !== 1 ? 's' : ''}!`
          : 'Aún no tienes matches mutuos. ¡Sigue explorando!'}
      </p>
      {connected.length > 0 && (
        <div style={{marginBottom:28, textAlign:'left'}}>
          <p style={{fontSize:13, fontWeight:600, color:'#374151', marginBottom:12}}>Tus conexiones</p>
          {connected.map(c => (
            <div key={c.userId} style={{display:'flex', alignItems:'center', gap:12, padding:'12px 16px',
              background:'white', border:'1px solid #e5e7eb', borderRadius:12, marginBottom:8}}>
              <Avatar name={c.name} size={36}/>
              <div style={{flex:1}}>
                <div style={{fontWeight:600, fontSize:14}}>{c.name}</div>
                <div style={{fontSize:12, color:'#6b7280'}}>{c.bio} · {c.location}</div>
              </div>
              <button onClick={() => navigate('/chat')}
                style={{padding:'6px 14px', background:'#4f46e5', color:'white',
                  border:'none', borderRadius:8, cursor:'pointer', fontSize:12, fontWeight:500}}>
                Chatear
              </button>
            </div>
          ))}
        </div>
      )}
      <button onClick={() => { setIndex(0); setConnected([]) }}
        style={{padding:'12px 28px', background:'#4f46e5', color:'white',
          border:'none', borderRadius:10, cursor:'pointer', fontSize:15, fontWeight:600}}>
        Ver de nuevo
      </button>
    </div>
  )

  return (
    <div style={{maxWidth:440, margin:'32px auto', padding:'0 16px', textAlign:'center'}}>
      {matchAlert && (
        <div style={{background:'linear-gradient(135deg, #4f46e5, #7c3aed)', color:'white',
          borderRadius:16, padding:'16px 20px', marginBottom:16, textAlign:'center',
          fontSize:15, fontWeight:600, boxShadow:'0 4px 20px rgba(79,70,229,0.4)'}}>
          🎉 {matchAlert}
        </div>
      )}
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20}}>
        <div>
          <h1 style={{fontSize:20, fontWeight:700, margin:0, color:'#111'}}>Tus matches</h1>
          <p style={{fontSize:13, color:'#9ca3af', margin:0}}>Sugeridos por IA</p>
        </div>
        <span style={{fontSize:13, color:'#6b7280', background:'#f3f4f6',
          padding:'4px 12px', borderRadius:20}}>
          {index + 1} / {matches.length}
        </span>
      </div>

      <div style={{
        background:'white',
        borderRadius:24,
        padding:'32px 28px',
        boxShadow:'0 4px 24px rgba(0,0,0,0.08)',
        border:'1px solid #f3f4f6',
        transform: decision === 'like' ? 'rotate(6deg) translateX(30px)' :
                   decision === 'pass' ? 'rotate(-6deg) translateX(-30px)' : 'none',
        opacity: decision ? 0.6 : 1,
        transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        minHeight:360,
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'
      }}>
        <Avatar name={current.name} size={88}/>
        <h2 style={{fontSize:22, fontWeight:700, margin:'16px 0 4px', color:'#111'}}>{current.name}</h2>
        <p style={{color:'#6b7280', margin:'0 0 16px', fontSize:14}}>
          {current.bio}{current.bio && current.location ? ' · ' : ''}{current.location && `📍 ${current.location}`}
        </p>
        <div style={{
          display:'inline-flex', alignItems:'center', gap:6,
          padding:'6px 16px', borderRadius:20,
          background:scoreBg(current.compatibilityScore),
          border:`1px solid ${scoreBorder(current.compatibilityScore)}`,
          marginBottom:16
        }}>
          <span style={{fontSize:18, fontWeight:700, color:scoreColor(current.compatibilityScore)}}>
            {current.compatibilityScore}
          </span>
          <span style={{fontSize:12, color:scoreColor(current.compatibilityScore)}}>/ 100</span>
        </div>
        <p style={{color:'#4b5563', fontSize:13, fontStyle:'italic', lineHeight:1.6,
          margin:0, padding:'0 8px'}}>
          "{current.explanation}"
        </p>
      </div>

      <div style={{display:'flex', justifyContent:'center', alignItems:'center', gap:20, marginTop:28}}>
        <button onClick={() => handleDecision('pass')}
          style={{width:56, height:56, borderRadius:'50%', border:'1.5px solid #fca5a5',
            background:'white', fontSize:22, cursor:'pointer',
            boxShadow:'0 2px 8px rgba(0,0,0,0.08)', transition:'all 0.15s'}}
          onMouseOver={e => { e.target.style.transform='scale(1.1)'; e.target.style.boxShadow='0 4px 16px rgba(239,68,68,0.2)' }}
          onMouseOut={e => { e.target.style.transform='scale(1)'; e.target.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)' }}>
          ✕
        </button>
        <button onClick={() => navigate('/chat')}
          style={{width:44, height:44, borderRadius:'50%', border:'1.5px solid #93c5fd',
            background:'white', fontSize:18, cursor:'pointer',
            boxShadow:'0 2px 8px rgba(0,0,0,0.08)'}}>
          💬
        </button>
        <button onClick={() => handleDecision('like')}
          style={{width:56, height:56, borderRadius:'50%', border:'1.5px solid #86efac',
            background:'white', fontSize:22, cursor:'pointer',
            boxShadow:'0 2px 8px rgba(0,0,0,0.08)', transition:'all 0.15s'}}
          onMouseOver={e => { e.target.style.transform='scale(1.1)'; e.target.style.boxShadow='0 4px 16px rgba(34,197,94,0.2)' }}
          onMouseOut={e => { e.target.style.transform='scale(1)'; e.target.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)' }}>
          ♥
        </button>
      </div>
      <p style={{color:'#d1d5db', fontSize:11, marginTop:12}}>✕ pasar · 💬 chatear · ♥ conectar</p>
    </div>
  )
}
