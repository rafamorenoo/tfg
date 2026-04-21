import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Register from './pages/Register'
import Users from './pages/Users'

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{padding:'12px 24px', background:'#4f46e5', display:'flex', gap:16}}>
        <span style={{color:'white', fontWeight:'bold', marginRight:'auto'}}>SkillSwap</span>
        <Link to="/" style={{color:'white', textDecoration:'none'}}>Registro</Link>
        <Link to="/users" style={{color:'white', textDecoration:'none'}}>Usuarios</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Register/>}/>
        <Route path="/users" element={<Users/>}/>
      </Routes>
    </BrowserRouter>
  )
}
