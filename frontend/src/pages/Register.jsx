import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', bio:'', location:'' })
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.post(`${API}/auth/register`, form)
      localStorage.setItem('token', res.data.token)
      const usersRes = await axios.get(`${API}/users`)
      const user = usersRes.data.find(u => u.email === form.email)
      localStorage.setItem('user', JSON.stringify({ id: user.id, email: user.email, name: user.name }))
      navigate('/profile')
    } catch(err) {
      setError(err.response?.data?.error || 'Error al registrar')
    }
    setLoading(false)
  }

  const fields = [
    { key:'name', label:'Nombre completo', placeholder:'Tu nombre', type:'text' },
    { key:'email', label:'Email', placeholder:'tu@email.com', type:'email' },
    { key:'password', label:'Contraseña', placeholder:'Mínimo 6 caracteres', type:'password' },
    { key:'bio', label:'Bio', placeholder:'Cuéntanos algo sobre ti...', type:'text' },
    { key:'location', label:'Ciudad', placeholder:'¿Dónde estás?', type:'text' },
  ]

  return (
    <div style={{minHeight:'calc(100vh - 60px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24}}>
      <div style={{width:'100%', maxWidth:440}}>
        <div style={{textAlign:'center', marginBottom:32}}>
          <div style={{width:56, height:56, background:'#4f46e5', borderRadius:16,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:28, margin:'0 auto 16px'}}>⚡</div>
          <h1 style={{fontSize:24, fontWeight:700, margin:'0 0 8px', color:'#111'}}>Únete a SkillSwap</h1>
          <p style={{color:'#6b7280', margin:0, fontSize:14}}>Intercambia habilidades con personas de todo el mundo</p>
        </div>

        <div style={{background:'white', borderRadius:16, padding:28,
          boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #e5e7eb'}}>
          <form onSubmit={submit}>
            {fields.map(({key, label, placeholder, type}) => (
              <div key={key} style={{marginBottom:14}}>
                <label style={{display:'block', fontSize:13, fontWeight:500, color:'#374151', marginBottom:6}}>{label}</label>
                <input type={type} value={form[key]} placeholder={placeholder}
                  onChange={e => setForm({...form, [key]: e.target.value})}
                  required={['name','email','password'].includes(key)}
                  style={{width:'100%', padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb',
                    fontSize:14, boxSizing:'border-box', outline:'none'}}/>
              </div>
            ))}
            {error && <p style={{color:'#ef4444', fontSize:13, marginBottom:12, textAlign:'center'}}>{error}</p>}
            <button type="submit" disabled={loading}
              style={{width:'100%', padding:12, background: loading ? '#a5b4fc' : '#4f46e5',
                color:'white', border:'none', borderRadius:10, cursor:'pointer',
                fontSize:15, fontWeight:600, marginTop:8}}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta gratis'}
            </button>
          </form>
          <p style={{textAlign:'center', marginTop:20, fontSize:13, color:'#6b7280'}}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{color:'#4f46e5', fontWeight:500, textDecoration:'none'}}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
