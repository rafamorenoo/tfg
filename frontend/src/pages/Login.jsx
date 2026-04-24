import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handle = e => setForm({...form, [e.target.name]: e.target.value})

  const submit = async e => {
    e.preventDefault()
    try {
      const res = await axios.post(`${API}/auth/login`, form)
      const token = res.data.token
      localStorage.setItem('token', token)
      const usersRes = await axios.get(`${API}/users`)
      const user = usersRes.data.find(u => u.email === form.email)
      localStorage.setItem('user', JSON.stringify({
        id: user.id,
        email: user.email,
        name: user.name
      }))
      navigate('/matches')
    } catch {
      setError('Email o contraseña incorrectos')
    }
  }

  return (
    <div style={{maxWidth:400, margin:'60px auto', padding:24, border:'1px solid #e5e7eb', borderRadius:8}}>
      <h2>Iniciar sesión</h2>
      <form onSubmit={submit}>
        <div style={{marginBottom:12}}>
          <label style={{display:'block', marginBottom:4}}>Email</label>
          <input type="email" name="email" value={form.email} onChange={handle} required
            style={{width:'100%', padding:8, borderRadius:4, border:'1px solid #ccc', boxSizing:'border-box'}}/>
        </div>
        <div style={{marginBottom:16}}>
          <label style={{display:'block', marginBottom:4}}>Contraseña</label>
          <input type="password" name="password" value={form.password} onChange={handle} required
            style={{width:'100%', padding:8, borderRadius:4, border:'1px solid #ccc', boxSizing:'border-box'}}/>
        </div>
        <button type="submit"
          style={{width:'100%', padding:10, background:'#4f46e5', color:'white', border:'none', borderRadius:4, cursor:'pointer'}}>
          Entrar
        </button>
      </form>
      {error && <p style={{color:'red', marginTop:12}}>{error}</p>}
      <p style={{textAlign:'center', marginTop:16, fontSize:14, color:'#6b7280'}}>
        ¿No tienes cuenta? <a href="/" style={{color:'#4f46e5'}}>Regístrate</a>
      </p>
    </div>
  )
}
