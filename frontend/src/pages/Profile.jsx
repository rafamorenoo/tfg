import { useState, useEffect } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

function Avatar({ name, size=80 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover'}}/>
}

export default function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [profile, setProfile] = useState(null)
  const [allSkills, setAllSkills] = useState([])
  const [form, setForm] = useState({ name:'', bio:'', location:'' })
  const [offeredIds, setOfferedIds] = useState([])
  const [wantedIds, setWantedIds] = useState([])
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)
  const [newSkill, setNewSkill] = useState({ name:'', category:'' })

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
    if (type === 'offered') setOfferedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    else setWantedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const save = async () => {
    setSaving(true)
    await axios.put(`${API}/users/${user.id}`, { ...form, offeredSkillIds: offeredIds, wantedSkillIds: wantedIds })
    localStorage.setItem('user', JSON.stringify({ ...user, name: form.name }))
    setMsg('✓ Perfil actualizado')
    setTimeout(() => setMsg(''), 3000)
    setSaving(false)
  }

  const addSkill = async () => {
    if (!newSkill.name) return
    const res = await axios.post(`${API}/skills`, {...newSkill, description:''})
    setAllSkills(prev => [...prev, res.data])
    setNewSkill({ name:'', category:'' })
  }

  if (!profile) return (
    <div style={{display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh', color:'#9ca3af'}}>
      Cargando perfil...
    </div>
  )

  const SkillButton = ({ skill, type }) => {
    const selected = type === 'offered' ? offeredIds.includes(skill.id) : wantedIds.includes(skill.id)
    return (
      <button onClick={() => toggleSkill(skill.id, type)} style={{
        padding:'7px 14px', borderRadius:20, cursor:'pointer', fontSize:13, margin:'3px',
        fontWeight: selected ? 600 : 400, transition:'all 0.15s',
        border: selected ? (type === 'offered' ? '1.5px solid #059669' : '1.5px solid #7c3aed') : '1.5px solid #e5e7eb',
        background: selected ? (type === 'offered' ? '#ecfdf5' : '#ede9fe') : 'white',
        color: selected ? (type === 'offered' ? '#059669' : '#7c3aed') : '#6b7280'
      }}>
        {selected ? '✓ ' : ''}{skill.name}
      </button>
    )
  }

  return (
    <div style={{maxWidth:600, margin:'0 auto', padding:32}}>
      <div style={{background:'white', borderRadius:20, padding:28, marginBottom:16,
        border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
        <div style={{display:'flex', alignItems:'center', gap:20, marginBottom:24}}>
          <Avatar name={form.name || profile.name} size={72}/>
          <div>
            <h2 style={{margin:'0 0 4px', fontSize:20, fontWeight:700}}>{profile.name}</h2>
            <p style={{margin:'0 0 4px', color:'#6b7280', fontSize:13}}>{profile.email}</p>
            <span style={{fontSize:11, padding:'2px 10px', borderRadius:10,
              background:'#ede9fe', color:'#5b21b6', fontWeight:500}}>
              {profile.role || 'USER'}
            </span>
          </div>
        </div>

        <h3 style={{fontSize:14, fontWeight:600, color:'#374151', margin:'0 0 14px'}}>Información básica</h3>
        {[['name','Nombre'],['bio','Bio'],['location','Ciudad']].map(([field, label]) => (
          <div key={field} style={{marginBottom:12}}>
            <label style={{display:'block', fontSize:12, color:'#6b7280', marginBottom:5}}>{label}</label>
            <input value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})}
              style={{width:'100%', padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb',
                fontSize:14, boxSizing:'border-box', outline:'none', background:'#fafafa'}}/>
          </div>
        ))}
      </div>

      {[['offered','Habilidades que ofreces','Lo que puedes enseñar'],
        ['wanted','Habilidades que buscas','Lo que quieres aprender']].map(([type, title, subtitle]) => (
        <div key={type} style={{background:'white', borderRadius:20, padding:24, marginBottom:12,
          border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
          <h3 style={{fontSize:14, fontWeight:600, color:'#374151', margin:'0 0 2px'}}>{title}</h3>
          <p style={{fontSize:12, color:'#9ca3af', margin:'0 0 14px'}}>{subtitle}</p>
          <div style={{display:'flex', flexWrap:'wrap'}}>
            {allSkills.map(s => <SkillButton key={s.id} skill={s} type={type}/>)}
          </div>
        </div>
      ))}

      <div style={{background:'white', borderRadius:20, padding:24, marginBottom:16,
        border:'1px solid #e5e7eb', boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
        <h3 style={{fontSize:14, fontWeight:600, color:'#374151', margin:'0 0 14px'}}>Añadir nueva habilidad</h3>
        <div style={{display:'flex', gap:8}}>
          <input placeholder="Nombre de la habilidad" value={newSkill.name}
            onChange={e => setNewSkill({...newSkill, name:e.target.value})}
            onKeyDown={e => e.key === 'Enter' && addSkill()}
            style={{flex:1, padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb', fontSize:13, outline:'none'}}/>
          <input placeholder="Categoría" value={newSkill.category}
            onChange={e => setNewSkill({...newSkill, category:e.target.value})}
            style={{width:130, padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb', fontSize:13, outline:'none'}}/>
          <button onClick={addSkill}
            style={{padding:'10px 18px', background:'#4f46e5', color:'white',
              border:'none', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:500, whiteSpace:'nowrap'}}>
            + Añadir
          </button>
        </div>
      </div>

      <button onClick={save} disabled={saving}
        style={{width:'100%', padding:14, background: saving ? '#a5b4fc' : '#4f46e5',
          color:'white', border:'none', borderRadius:12, cursor:'pointer',
          fontSize:15, fontWeight:700, letterSpacing:'0.01em'}}>
        {saving ? 'Guardando...' : 'Guardar cambios'}
      </button>

      {msg && (
        <div style={{textAlign:'center', color:'#059669', marginTop:12,
          fontWeight:500, fontSize:14, padding:'10px', background:'#ecfdf5',
          borderRadius:10, border:'1px solid #a7f3d0'}}>
          {msg}
        </div>
      )}
    </div>
  )
}
