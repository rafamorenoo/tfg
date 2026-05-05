import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUsers } from '../services/api'

function Avatar({ name, size=40 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover', flexShrink:0}}/>
}

export default function Users() {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    getUsers().then(res => setUsers(res.data))
  }, [])

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.location?.toLowerCase().includes(search.toLowerCase()) ||
    u.bio?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{maxWidth:720, margin:'0 auto', padding:32}}>
      <div style={{marginBottom:28}}>
        <h1 style={{fontSize:24, fontWeight:700, margin:'0 0 4px', color:'#111'}}>Comunidad</h1>
        <p style={{color:'#6b7280', margin:'0 0 20px', fontSize:14}}>{users.length} personas intercambiando habilidades</p>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nombre, ciudad o habilidad..."
          style={{width:'100%', padding:'12px 16px', borderRadius:12, border:'1px solid #e5e7eb',
            fontSize:14, boxSizing:'border-box', background:'white', outline:'none'}}/>
      </div>

      <div style={{display:'grid', gap:12}}>
        {filtered.map(u => (
          <div key={u.id} onClick={() => navigate(`/user/${u.id}`)} style={{cursor:'pointer', background:'white', border:'1px solid #e5e7eb', borderRadius:16,
            padding:20, display:'flex', alignItems:'flex-start', gap:16,
            boxShadow:'0 1px 2px rgba(0,0,0,0.04)', transition:'box-shadow 0.2s'}}
            onMouseOver={e => e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,0.08)'}
            onMouseOut={e => e.currentTarget.style.boxShadow='0 1px 2px rgba(0,0,0,0.04)'}>
            <Avatar name={u.name} size={48}/>
            <div style={{flex:1, minWidth:0}}>
              <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:2}}>
                <span style={{fontWeight:600, fontSize:16, color:'#111'}}>{u.name}</span>
                {u.role === 'ADMIN' && (
                  <span style={{fontSize:11, padding:'2px 8px', borderRadius:10,
                    background:'#fef3c7', color:'#92400e', fontWeight:500}}>Admin</span>
                )}
              </div>
              <p style={{color:'#6b7280', fontSize:13, margin:'0 0 10px'}}>
                {u.bio && <span>{u.bio}</span>}
                {u.bio && u.location && <span> · </span>}
                {u.location && <span>📍 {u.location}</span>}
              </p>
              <div style={{display:'flex', flexWrap:'wrap', gap:6}}>
                {u.offeredSkills?.map(s => (
                  <span key={s.id} style={{fontSize:12, padding:'3px 10px', borderRadius:20,
                    background:'#d1fae5', color:'#065f46', fontWeight:500}}>
                    ✓ {s.name}
                  </span>
                ))}
                {u.wantedSkills?.map(s => (
                  <span key={s.id} style={{fontSize:12, padding:'3px 10px', borderRadius:20,
                    background:'#ede9fe', color:'#5b21b6', fontWeight:500}}>
                    → {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
