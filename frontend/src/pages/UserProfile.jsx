import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

function Avatar({ name, size=80 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover'}}/>
}

export default function UserProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const currentUser = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    axios.get(`${API}/users/${id}`).then(res => setProfile(res.data))
  }, [id])

  if (!profile) return (
    <div style={{display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', color:'#9ca3af'}}>
      Cargando perfil...
    </div>
  )

  return (
    <div style={{maxWidth:560, margin:'40px auto', padding:24}}>
      <button onClick={() => navigate(-1)}
        style={{background:'none', border:'none', cursor:'pointer', color:'#6b7280',
          fontSize:14, marginBottom:20, display:'flex', alignItems:'center', gap:6}}>
        ← Volver
      </button>

      <div style={{background:'white', borderRadius:20, padding:28, marginBottom:16,
        border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
        <div style={{display:'flex', alignItems:'center', gap:20, marginBottom:24}}>
          <Avatar name={profile.name} size={72}/>
          <div>
            <h2 style={{margin:'0 0 4px', fontSize:22, fontWeight:700}}>{profile.name}</h2>
            <p style={{margin:'0 0 8px', color:'#6b7280', fontSize:14}}>
              {profile.bio && <span>{profile.bio}</span>}
              {profile.bio && profile.location && <span> · </span>}
              {profile.location && <span>📍 {profile.location}</span>}
            </p>
            {currentUser?.id !== profile.id && (
              <button onClick={() => navigate('/chat')}
                style={{padding:'8px 18px', background:'#4f46e5', color:'white',
                  border:'none', borderRadius:20, cursor:'pointer', fontSize:13, fontWeight:500}}>
                💬 Enviar mensaje
              </button>
            )}
          </div>
        </div>

        {profile.offeredSkills?.length > 0 && (
          <div style={{marginBottom:20}}>
            <h3 style={{fontSize:14, fontWeight:600, color:'#374151', margin:'0 0 10px'}}>
              Habilidades que ofrece
            </h3>
            <div style={{display:'flex', flexWrap:'wrap', gap:6}}>
              {profile.offeredSkills.map(s => (
                <span key={s.id} style={{padding:'6px 14px', borderRadius:20, fontSize:13,
                  background:'#ecfdf5', color:'#059669', fontWeight:500, border:'1px solid #a7f3d0'}}>
                  ✓ {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.wantedSkills?.length > 0 && (
          <div>
            <h3 style={{fontSize:14, fontWeight:600, color:'#374151', margin:'0 0 10px'}}>
              Habilidades que busca
            </h3>
            <div style={{display:'flex', flexWrap:'wrap', gap:6}}>
              {profile.wantedSkills.map(s => (
                <span key={s.id} style={{padding:'6px 14px', borderRadius:20, fontSize:13,
                  background:'#ede9fe', color:'#7c3aed', fontWeight:500, border:'1px solid #c4b5fd'}}>
                  → {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {!profile.offeredSkills?.length && !profile.wantedSkills?.length && (
          <p style={{color:'#9ca3af', fontSize:14, textAlign:'center', padding:'20px 0'}}>
            Este usuario aún no ha añadido habilidades
          </p>
        )}
      </div>
    </div>
  )
}
