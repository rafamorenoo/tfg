import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Register from './pages/Register'
import Users from './pages/Users'
import Matches from './pages/Matches'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Profile from './pages/Profile'
import Landing from './pages/Landing'
import UserProfile from './pages/UserProfile'

function Avatar({ name, size=32 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover'}}/>
}

function Nav() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }
  const active = (path) => location.pathname === path

  return (
    <nav style={{
      background:'white',
      borderBottom:'1px solid #e5e7eb',
      padding:'0 24px',
      display:'flex',
      alignItems:'center',
      height:60,
      position:'sticky',
      top:0,
      zIndex:100,
      boxShadow:'0 1px 3px rgba(0,0,0,0.06)'
    }}>
      <Link to={user ? '/matches' : '/'} style={{textDecoration:'none', display:'flex', alignItems:'center', gap:8, marginRight:'auto'}}>
        <div style={{width:32, height:32, background:'#4f46e5', borderRadius:8,
          display:'flex', alignItems:'center', justifyContent:'center', fontSize:18}}>⚡</div>
        <span style={{fontWeight:700, fontSize:18, color:'#111'}}>SkillSwap</span>
      </Link>

      {user ? (
        <div style={{display:'flex', alignItems:'center', gap:4}}>
          {[
            {path:'/matches', icon:'🎯', label:'Matches'},
            {path:'/users', icon:'👥', label:'Comunidad'},
            {path:'/chat', icon:'💬', label:'Mensajes'},
          ].map(({path, icon, label}) => (
            <Link key={path} to={path} style={{
              textDecoration:'none',
              padding:'6px 12px',
              borderRadius:8,
              fontSize:14,
              fontWeight: active(path) ? 600 : 400,
              color: active(path) ? '#4f46e5' : '#6b7280',
              background: active(path) ? '#ede9fe' : 'transparent',
              display:'flex', alignItems:'center', gap:6
            }}>
              <span>{icon}</span>{label}
            </Link>
          ))}
          <Link to="/profile" style={{
            marginLeft:8, textDecoration:'none', display:'flex',
            alignItems:'center', gap:8, padding:'4px 12px 4px 4px',
            borderRadius:24, border:'1px solid #e5e7eb',
            background: active('/profile') ? '#f3f4f6' : 'white'
          }}>
            <Avatar name={user.name} size={28}/>
            <span style={{fontSize:13, fontWeight:500, color:'#374151'}}>{user.name}</span>
          </Link>
          <button onClick={logout} style={{
            marginLeft:8, padding:'6px 14px', background:'transparent',
            border:'1px solid #e5e7eb', borderRadius:8, cursor:'pointer',
            fontSize:13, color:'#6b7280'
          }}>Salir</button>
        </div>
      ) : (
        <div style={{display:'flex', gap:8}}>
          <Link to="/login" style={{
            padding:'8px 16px', borderRadius:8, textDecoration:'none',
            fontSize:14, color:'#6b7280', border:'1px solid #e5e7eb'
          }}>Iniciar sesión</Link>
          <Link to="/" style={{
            padding:'8px 16px', borderRadius:8, textDecoration:'none',
            fontSize:14, color:'white', background:'#4f46e5', fontWeight:500
          }}>Registrarse</Link>
        </div>
      )}
    </nav>
  )
}

export { Avatar }

export default function App() {
  return (
    <BrowserRouter>
      <Nav/>
      <div style={{minHeight:'calc(100vh - 60px)', background:'#f9fafb'}}>
        <Routes>
          <Route path="/" element={<Landing/>}/>
        <Route path="/register" element={<Register/>}/>
          <Route path="/login" element={<Login/>}/>
          <Route path="/users" element={<Users/>}/>
          <Route path="/matches" element={<Matches/>}/>
          <Route path="/chat" element={<Chat/>}/>
          <Route path="/profile" element={<Profile/>}/>
        <Route path="/user/:id" element={<UserProfile/>}/>
        </Routes>
      </div>
    </BrowserRouter>
  )
}
