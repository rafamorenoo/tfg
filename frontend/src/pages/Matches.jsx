import { useEffect, useState } from 'react'
import { suggestMatches } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Matches() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    fetchMatches()
  }, [])

  const fetchMatches = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await suggestMatches(user.id)
      setMatches(res.data)
    } catch(e) {
      setError('Error cargando matches')
    }
    setLoading(false)
  }

  const scoreColor = s => s >= 70 ? '#16a34a' : s >= 60 ? '#d97706' : '#6b7280'

  if (loading) return (
    <div style={{textAlign:'center', marginTop:80, color:'#6b7280'}}>
      Buscando tus mejores matches...
    </div>
  )

  return (
    <div style={{maxWidth:640, margin:'40px auto', padding:24}}>
      <h2 style={{marginBottom:4}}>Tus matches</h2>
      <p style={{color:'#6b7280', marginBottom:24, fontSize:14}}>
        Personas con habilidades complementarias a las tuyas, ordenadas por compatibilidad.
      </p>
      {error && <p style={{color:'red'}}>{error}</p>}
      {matches.length === 0 && !loading && (
        <div style={{textAlign:'center', padding:40, color:'#9ca3af'}}>
          <div style={{fontSize:48, marginBottom:12}}>🔍</div>
          <p>No hay matches aún. Añade habilidades a tu perfil para encontrar personas compatibles.</p>
        </div>
      )}
      {matches.map((m, i) => (
        <div key={m.userId} style={{border:'1px solid #e5e7eb', borderRadius:12, padding:20, marginBottom:12,
          display:'flex', justifyContent:'space-between', alignItems:'flex-start',
          boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
          <div style={{flex:1}}>
            <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
              <div style={{width:36, height:36, borderRadius:'50%', background:'#ede9fe',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:700, color:'#4f46e5', fontSize:14}}>
                {m.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{fontWeight:600, fontSize:16}}>{m.name}</div>
                <div style={{color:'#6b7280', fontSize:13}}>{m.bio} · {m.location}</div>
              </div>
            </div>
            <div style={{fontSize:13, color:'#374151', fontStyle:'italic', marginTop:8, paddingLeft:44}}>
              "{m.explanation}"
            </div>
            <button
              onClick={() => navigate('/chat')}
              style={{marginTop:12, marginLeft:44, padding:'6px 16px', background:'#4f46e5',
                color:'white', border:'none', borderRadius:6, cursor:'pointer', fontSize:13}}>
              💬 Iniciar chat
            </button>
          </div>
          <div style={{textAlign:'center', minWidth:64, marginLeft:16}}>
            <div style={{fontSize:28, fontWeight:700, color:scoreColor(m.compatibilityScore)}}>
              {m.compatibilityScore}
            </div>
            <div style={{fontSize:11, color:'#9ca3af'}}>/ 100</div>
          </div>
        </div>
      ))}
    </div>
  )
}
