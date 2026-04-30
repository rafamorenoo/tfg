import { useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export default function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [profile, setProfile] = useState(null)
  const [allSkills, setAllSkills] = useState([])
  const [form, setForm] = useState({ name:'', bio:'', location:'' })
  const [offeredIds, setOfferedIds] = useState([])
  const [wantedIds, setWantedIds] = useState([])
  const [msg, setMsg] = useState('')
  const [newSkill, setNewSkill] = useState({ name:'', category:'', description:'' })

  useEffect(() => {
    if (!user) return
    axios.get(`${API}/users/${user.id}`).then(res => {
      setProfile(res.data)
      setForm({ name: res.data.name || '', bio: res.data.bio || '', location: res.data.location || '' })
      setOfferedIds(res.data.offeredSkills?.map(s => s.id) || [])
      setWantedIds(res.data.wantedSkills?.map(s => s.id) || [])
    })
    axios.get(`${API}/skills`).then(res => setAllSkills(res.data))
  }, [])

  const toggleSkill = (id, type) => {
    if (type === 'offered') {
      setOfferedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    } else {
      setWantedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    }
  }

  const save = async () => {
    await axios.put(`${API}/users/${user.id}`, {
      ...form,
      offeredSkillIds: offeredIds,
      wantedSkillIds: wantedIds
    })
    localStorage.setItem('user', JSON.stringify({ ...user, name: form.name }))
    setMsg('Perfil actualizado correctamente')
    setTimeout(() => setMsg(''), 3000)
  }

  const addSkill = async () => {
    if (!newSkill.name) return
    const res = await axios.post(`${API}/skills`, newSkill)
    setAllSkills(prev => [...prev, res.data])
    setNewSkill({ name:'', category:'', description:'' })
  }

  if (!profile) return <div style={{textAlign:'center', marginTop:80, color:'#9ca3af'}}>Cargando perfil...</div>

  const skillPill = (skill, type) => {
    const selected = type === 'offered' ? offeredIds.includes(skill.id) : wantedIds.includes(skill.id)
    const color = type === 'offered' ? '#059669' : '#7c3aed'
    const bg = type === 'offered' ? (selected ? '#d1fae5' : '#f3f4f6') : (selected ? '#ede9fe' : '#f3f4f6')
    return (
      <button key={skill.id} onClick={() => toggleSkill(skill.id, type)}
        style={{ padding:'6px 14px', borderRadius:20, border:`1.5px solid ${selected ? color : '#e5e7eb'}`,
          background:bg, color: selected ? color : '#6b7280', cursor:'pointer',
          fontSize:13, fontWeight: selected ? 600 : 400, margin:'4px', transition:'all 0.15s' }}>
        {selected ? '✓ ' : ''}{skill.name}
      </button>
    )
  }

  return (
    <div style={{maxWidth:560, margin:'40px auto', padding:24}}>
      <div style={{display:'flex', alignItems:'center', gap:16, marginBottom:28}}>
        <div style={{width:64, height:64, borderRadius:'50%', background:'#ede9fe',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:28, fontWeight:700, color:'#4f46e5'}}>
          {profile.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 style={{margin:0}}>{profile.name}</h2>
          <p style={{margin:0, color:'#9ca3af', fontSize:13}}>{profile.email}</p>
        </div>
      </div>

      <div style={{background:'white', border:'1px solid #e5e7eb', borderRadius:12, padding:20, marginBottom:16}}>
        <h3 style={{margin:'0 0 16px', fontSize:15}}>Información básica</h3>
        {[['name','Nombre'],['bio','Bio'],['location','Ciudad']].map(([field, label]) => (
          <div key={field} style={{marginBottom:12}}>
            <label style={{display:'block', fontSize:13, color:'#6b7280', marginBottom:4}}>{label}</label>
            <input value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})}
              style={{width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #e5e7eb',
                fontSize:14, boxSizing:'border-box'}}/>
          </div>
        ))}
      </div>

      <div style={{background:'white', border:'1px solid #e5e7eb', borderRadius:12, padding:20, marginBottom:16}}>
        <h3 style={{margin:'0 0 4px', fontSize:15}}>Habilidades que ofreces</h3>
        <p style={{color:'#9ca3af', fontSize:12, margin:'0 0 12px'}}>Lo que puedes enseñar</p>
        <div>{allSkills.map(s => skillPill(s, 'offered'))}</div>
      </div>

      <div style={{background:'white', border:'1px solid #e5e7eb', borderRadius:12, padding:20, marginBottom:16}}>
        <h3 style={{margin:'0 0 4px', fontSize:15}}>Habilidades que buscas</h3>
        <p style={{color:'#9ca3af', fontSize:12, margin:'0 0 12px'}}>Lo que quieres aprender</p>
        <div>{allSkills.map(s => skillPill(s, 'wanted'))}</div>
      </div>

      <div style={{background:'white', border:'1px solid #e5e7eb', borderRadius:12, padding:20, marginBottom:16}}>
        <h3 style={{margin:'0 0 12px', fontSize:15}}>Añadir nueva habilidad</h3>
        <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
          <input placeholder="Nombre" value={newSkill.name}
            onChange={e => setNewSkill({...newSkill, name:e.target.value})}
            style={{flex:1, minWidth:120, padding:'8px 12px', borderRadius:8,
              border:'1px solid #e5e7eb', fontSize:13}}/>
          <input placeholder="Categoría" value={newSkill.category}
            onChange={e => setNewSkill({...newSkill, category:e.target.value})}
            style={{flex:1, minWidth:100, padding:'8px 12px', borderRadius:8,
              border:'1px solid #e5e7eb', fontSize:13}}/>
          <button onClick={addSkill}
            style={{padding:'8px 16px', background:'#4f46e5', color:'white',
              border:'none', borderRadius:8, cursor:'pointer', fontSize:13}}>
            + Añadir
          </button>
        </div>
      </div>

      <button onClick={save}
        style={{width:'100%', padding:14, background:'#4f46e5', color:'white',
          border:'none', borderRadius:10, cursor:'pointer', fontSize:16, fontWeight:600}}>
        Guardar cambios
      </button>

      {msg && <p style={{textAlign:'center', color:'#059669', marginTop:12, fontWeight:500}}>{msg}</p>}
    </div>
  )
}
