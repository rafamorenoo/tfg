import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.post(`${API}/auth/login`, form)
      localStorage.setItem('token', res.data.token)
      const usersRes = await axios.get(`${API}/users`)
      const user = usersRes.data.find(u => u.email === form.email)
      localStorage.setItem('user', JSON.stringify({ id: user.id, email: user.email, name: user.name }))
      navigate('/matches')
    } catch {
      setError('Email o contraseña incorrectos')
    }
    setLoading(false)
  }

  return (
    <div style={{minHeight:'calc(100vh - 60px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24}}>
      <div style={{width:'100%', maxWidth:400}}>
        <div style={{textAlign:'center', marginBottom:32}}>
          <div style={{width:56, height:56, background:'#4f46e5', borderRadius:16,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:28, margin:'0 auto 16px'}}>⚡</div>
          <h1 style={{fontSize:24, fontWeight:700, margin:'0 0 8px', color:'#111'}}>Bienvenido de nuevo</h1>
          <p style={{color:'#6b7280', margin:0, fontSize:14}}>Inicia sesión para ver tus matches</p>
        </div>

        <div style={{background:'white', borderRadius:16, padding:28, boxShadow:'0 1px 3px rgba(0,0,0,0.08)', border:'1px solid #e5e7eb'}}>
          <form onSubmit={submit}>
            <div style={{marginBottom:16}}>
              <label style={{display:'block', fontSize:13, fontWeight:500, color:'#374151', marginBottom:6}}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required
                placeholder="tu@email.com"
                style={{width:'100%', padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb',
                  fontSize:14, boxSizing:'border-box', outline:'none'}}/>
            </div>
            <div style={{marginBottom:24}}>
              <label style={{display:'block', fontSize:13, fontWeight:500, color:'#374151', marginBottom:6}}>Contraseña</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required
                placeholder="••••••••"
                style={{width:'100%', padding:'10px 14px', borderRadius:10, border:'1px solid #e5e7eb',
                  fontSize:14, boxSizing:'border-box', outline:'none'}}/>
            </div>
            {error && <p style={{color:'#ef4444', fontSize:13, marginBottom:16, textAlign:'center'}}>{error}</p>}
            <button type="submit" disabled={loading}
              style={{width:'100%', padding:12, background: loading ? '#a5b4fc' : '#4f46e5',
                color:'white', border:'none', borderRadius:10, cursor:'pointer',
                fontSize:15, fontWeight:600}}>
              {loading ? 'Entrando...' : 'Iniciar sesión'}
            </button>
          </form>
          <p style={{textAlign:'center', marginTop:20, fontSize:13, color:'#6b7280'}}>
            ¿No tienes cuenta?{' '}
            <Link to="/register" style={{color:'#4f46e5', fontWeight:500, textDecoration:'none'}}>Regístrate gratis</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
