import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import Register from './pages/Register'
import Users from './pages/Users'
import Matches from './pages/Matches'
import Login from './pages/Login'
import Chat from './pages/Chat'
import Profile from './pages/Profile'

function Nav() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }
  return (
    <nav style={{padding:'12px 24px', background:'#4f46e5', display:'flex', gap:16, alignItems:'center'}}>
      <span style={{color:'white', fontWeight:'bold', marginRight:'auto', fontSize:18}}>⚡ SkillSwap</span>
      {user ? (
        <>
          <Link to="/matches" style={{color:'white', textDecoration:'none'}}>Matches IA</Link>
          <Link to="/users" style={{color:'white', textDecoration:'none'}}>Usuarios</Link>
          <Link to="/chat" style={{color:'white', textDecoration:'none'}}>Chat</Link>
          <Link to="/profile" style={{color:'#c7d2fe', textDecoration:'none', fontSize:13}}>
            👤 {user.name}
          </Link>
          <button onClick={logout} style={{background:'transparent', border:'1px solid white',
            color:'white', padding:'4px 12px', borderRadius:4, cursor:'pointer'}}>
            Salir
          </button>
        </>
      ) : (
        <>
          <Link to="/" style={{color:'white', textDecoration:'none'}}>Registro</Link>
          <Link to="/login" style={{color:'white', textDecoration:'none'}}>Login</Link>
        </>
      )}
    </nav>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav/>
      <Routes>
        <Route path="/" element={<Register/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/users" element={<Users/>}/>
        <Route path="/matches" element={<Matches/>}/>
        <Route path="/chat" element={<Chat/>}/>
        <Route path="/profile" element={<Profile/>}/>
      </Routes>
    </BrowserRouter>
  )
}
