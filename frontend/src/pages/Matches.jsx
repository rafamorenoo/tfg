import { useEffect, useState } from 'react'
import { suggestMatches } from '../services/api'

export default function Matches() {
  const [userId, setUserId] = useState('1')
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchMatches = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await suggestMatches(userId)
      setMatches(res.data)
    } catch(e) {
      setError('Error conectando con el backend: ' + (e.message || ''))
    }
    setLoading(false)
  }

  useEffect(() => { fetchMatches() }, [])

  const scoreColor = s => s >= 70 ? '#16a34a' : s >= 60 ? '#d97706' : '#6b7280'

  return (
    <div style={{maxWidth:640, margin:'40px auto', padding:24}}>
      <h2>Motor de Matching IA</h2>
      <div style={{display:'flex', gap:8, marginBottom:24}}>
        <input
          type="number" value={userId} onChange={e => setUserId(e.target.value)}
          placeholder="ID de usuario" min="1"
          style={{padding:8, borderRadius:4, border:'1px solid #ccc', width:120}}
        />
        <button onClick={fetchMatches}
          style={{padding:'8px 16px', background:'#4f46e5', color:'white', border:'none', borderRadius:4, cursor:'pointer'}}>
          {loading ? 'Buscando...' : 'Buscar matches'}
        </button>
      </div>
      {error && <p style={{color:'red'}}>{error}</p>}
      {matches.map((m, i) => (
        <div key={m.userId} style={{border:'1px solid #e5e7eb', borderRadius:8, padding:16, marginBottom:12, display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
          <div>
            <div style={{fontWeight:600, fontSize:16}}>#{i+1} {m.name}</div>
            <div style={{color:'#6b7280', fontSize:13, margin:'4px 0'}}>{m.bio} · {m.location}</div>
            <div style={{fontSize:13, color:'#374151', fontStyle:'italic'}}>"{m.explanation}"</div>
          </div>
          <div style={{textAlign:'center', minWidth:64}}>
            <div style={{fontSize:24, fontWeight:700, color:scoreColor(m.compatibilityScore)}}>
              {m.compatibilityScore}
            </div>
            <div style={{fontSize:11, color:'#9ca3af'}}>/ 100</div>
          </div>
        </div>
      ))}
      {matches.length === 0 && !loading && !error && (
        <p style={{color:'#9ca3af'}}>No hay matches disponibles para este usuario.</p>
      )}
    </div>
  )
}
