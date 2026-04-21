import { useEffect, useState } from 'react'
import { getUsers } from '../services/api'

export default function Users() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    getUsers().then(res => setUsers(res.data))
  }, [])

  return (
    <div style={{maxWidth:600, margin:'40px auto', padding:24}}>
      <h2>Usuarios registrados ({users.length})</h2>
      {users.map(u => (
        <div key={u.id} style={{border:'1px solid #ddd', borderRadius:8, padding:16, marginBottom:12}}>
          <strong>{u.name}</strong> — {u.email}<br/>
          <small>{u.bio} · {u.location} · {u.role}</small>
        </div>
      ))}
    </div>
  )
}
