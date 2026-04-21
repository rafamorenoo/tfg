import { useState } from 'react'
import { registerUser } from '../services/api'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', bio:'', location:'' })
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  const handle = e => setForm({...form, [e.target.name]: e.target.value})

  const submit = async e => {
    e.preventDefault()
    try {
      const res = await registerUser(form)
      setMsg(`Usuario ${res.data.name} registrado con éxito (id: ${res.data.id})`)
      setError('')
    } catch(err) {
      setError(err.response?.data?.message || 'Error al registrar')
      setMsg('')
    }
  }

  return (
    <div style={{maxWidth:400, margin:'60px auto', padding:24, border:'1px solid #ddd', borderRadius:8}}>
      <h2>Registro — SkillSwap</h2>
      <form onSubmit={submit}>
        {['name','email','password','bio','location'].map(field => (
          <div key={field} style={{marginBottom:12}}>
            <label style={{display:'block', marginBottom:4, textTransform:'capitalize'}}>{field}</label>
            <input
              type={field === 'password' ? 'password' : 'text'}
              name={field} value={form[field]} onChange={handle}
              required={['name','email','password'].includes(field)}
              style={{width:'100%', padding:8, borderRadius:4, border:'1px solid #ccc', boxSizing:'border-box'}}
            />
          </div>
        ))}
        <button type="submit" style={{width:'100%', padding:10, background:'#4f46e5', color:'white', border:'none', borderRadius:4, cursor:'pointer'}}>
          Registrarse
        </button>
      </form>
      {msg && <p style={{color:'green', marginTop:12}}>{msg}</p>}
      {error && <p style={{color:'red', marginTop:12}}>{error}</p>}
    </div>
  )
}
