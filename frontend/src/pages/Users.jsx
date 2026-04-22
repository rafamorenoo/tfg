import { useEffect, useState } from 'react'
import { getUsers } from '../services/api'

export default function Users() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    getUsers().then(res => setUsers(res.data))
  }, [])

  return (
    <div style={{maxWidth:640, margin:'40px auto', padding:24}}>
      <h2>Usuarios registrados ({users.length})</h2>
      {users.map(u => (
        <div key={u.id} style={{border:'1px solid #e5e7eb', borderRadius:8, padding:16, marginBottom:12}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <strong style={{fontSize:16}}>{u.name}</strong>
              <span style={{color:'#6b7280', marginLeft:8}}>{u.email}</span>
            </div>
            <span style={{fontSize:11, background:'#ede9fe', color:'#5b21b6', padding:'2px 8px', borderRadius:12}}>
              {u.role}
            </span>
          </div>
          <div style={{color:'#6b7280', fontSize:13, margin:'6px 0'}}>
            {u.bio} · {u.location}
          </div>
          {u.offeredSkills?.length > 0 && (
            <div style={{marginTop:8}}>
              <span style={{fontSize:12, color:'#059669', fontWeight:500}}>Ofrece: </span>
              {u.offeredSkills.map(s => (
                <span key={s.id} style={{fontSize:12, background:'#d1fae5', color:'#065f46', padding:'2px 8px', borderRadius:12, marginRight:4}}>
                  {s.name}
                </span>
              ))}
            </div>
          )}
          {u.wantedSkills?.length > 0 && (
            <div style={{marginTop:6}}>
              <span style={{fontSize:12, color:'#7c3aed', fontWeight:500}}>Busca: </span>
              {u.wantedSkills.map(s => (
                <span key={s.id} style={{fontSize:12, background:'#ede9fe', color:'#5b21b6', padding:'2px 8px', borderRadius:12, marginRight:4}}>
                  {s.name}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
