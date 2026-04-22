import { useState, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'

const API_WS = (import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:8080')
  .replace('https://', 'wss://')
  .replace('http://', 'ws://')

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [room, setRoom] = useState('general')
  const [connected, setConnected] = useState(false)
  const clientRef = useRef(null)
  const bottomRef = useRef(null)
  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Anónimo","email":""}')

  useEffect(() => {
    const client = new Client({
      brokerURL: `${API_WS}/ws/websocket`,
      onConnect: () => {
        setConnected(true)
        client.subscribe(`/topic/chat/${room}`, msg => {
          setMessages(prev => [...prev, JSON.parse(msg.body)])
        })
        client.publish({
          destination: `/app/chat/${room}/join`,
          body: JSON.stringify({ senderName: user.name, senderEmail: user.email, type: 'JOIN' })
        })
      },
      onDisconnect: () => setConnected(false),
      onStompError: (frame) => console.error('STOMP error', frame)
    })
    client.activate()
    clientRef.current = client
    return () => client.deactivate()
  }, [room])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    if (!input.trim() || !connected) return
    clientRef.current.publish({
      destination: `/app/chat/${room}`,
      body: JSON.stringify({
        senderName: user.name,
        senderEmail: user.email,
        content: input,
        type: 'CHAT'
      })
    })
    setInput('')
  }

  const handleKey = e => { if (e.key === 'Enter') sendMessage() }

  const scoreColor = connected ? '#065f46' : '#991b1b'
  const scoreBg = connected ? '#d1fae5' : '#fee2e2'

  return (
    <div style={{maxWidth:640, margin:'40px auto', padding:24}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
        <h2 style={{margin:0}}>Chat en tiempo real</h2>
        <span style={{fontSize:12, padding:'4px 10px', borderRadius:12, background:scoreBg, color:scoreColor}}>
          {connected ? '● Conectado' : '○ Desconectado'}
        </span>
      </div>
      <div style={{display:'flex', gap:8, marginBottom:16}}>
        <input value={room} onChange={e => setRoom(e.target.value)}
          placeholder="Sala (ej: general, match-1-2)"
          style={{flex:1, padding:8, borderRadius:4, border:'1px solid #ccc'}}/>
      </div>
      <div style={{border:'1px solid #e5e7eb', borderRadius:8, height:380, overflowY:'auto', padding:16, marginBottom:12, background:'#f9fafb'}}>
        {messages.length === 0 && (
          <p style={{color:'#9ca3af', textAlign:'center', marginTop:80}}>No hay mensajes aún</p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{marginBottom:12, display:'flex',
            flexDirection: m.senderEmail === user.email ? 'row-reverse' : 'row', gap:8}}>
            {m.type === 'JOIN' ? (
              <div style={{width:'100%', textAlign:'center', fontSize:12, color:'#9ca3af', fontStyle:'italic'}}>
                {m.content}
              </div>
            ) : (
              <div style={{maxWidth:'70%'}}>
                <div style={{fontSize:11, color:'#6b7280', marginBottom:2,
                  textAlign: m.senderEmail === user.email ? 'right' : 'left'}}>
                  {m.senderName}
                </div>
                <div style={{padding:'8px 12px', borderRadius:12, fontSize:14,
                  background: m.senderEmail === user.email ? '#4f46e5' : 'white',
                  color: m.senderEmail === user.email ? 'white' : '#111',
                  border: m.senderEmail === user.email ? 'none' : '1px solid #e5e7eb'}}>
                  {m.content}
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef}/>
      </div>
      <div style={{display:'flex', gap:8}}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder="Escribe un mensaje..." disabled={!connected}
          style={{flex:1, padding:10, borderRadius:4, border:'1px solid #ccc'}}/>
        <button onClick={sendMessage} disabled={!connected}
          style={{padding:'10px 20px', background:'#4f46e5', color:'white', border:'none', borderRadius:4, cursor:'pointer'}}>
          Enviar
        </button>
      </div>
    </div>
  )
}
