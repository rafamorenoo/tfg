import { useState, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const API_WS = API.replace('/api','').replace('https://','wss://').replace('http://','ws://')

function Avatar({ name, size=36 }) {
  const url = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'U')}&backgroundColor=4f46e5&textColor=ffffff&fontSize=40`
  return <img src={url} alt={name} style={{width:size, height:size, borderRadius:'50%', objectFit:'cover', flexShrink:0}}/>
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' })
}

export default function Chat() {
  const [tab, setTab] = useState('private')
  const [globalMessages, setGlobalMessages] = useState([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [privateMessages, setPrivateMessages] = useState([])
  const clientRef = useRef(null)
  const bottomRef = useRef(null)
  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Anónimo","email":"","id":1}')

  useEffect(() => {
    axios.get(`${API}/likes/${user.id}/matches`).then(res => setUsers(res.data)).catch(() => {
      axios.get(`${API}/users`).then(res => setUsers(res.data.filter(u => u.id !== user.id)))
    })
    const client = new Client({
      brokerURL: `${API_WS}/ws/websocket`,
      onConnect: () => {
        setConnected(true)
        client.subscribe(`/topic/chat/general`, msg => {
          setGlobalMessages(prev => [...prev, JSON.parse(msg.body)])
        })
        client.subscribe(`/topic/private/${user.id}`, msg => {
          const data = JSON.parse(msg.body)
          setPrivateMessages(prev => {
            const exists = prev.some(m => m.content === data.content && (m.sender?.id === data.senderId || m.senderId === data.senderId))
            if (exists) return prev
            return [...prev, { content: data.content, sender: { id: data.senderId, name: data.senderName }, receiver: { id: data.receiverId }, createdAt: new Date().toISOString() }]
          })
        })
        client.publish({ destination: `/app/chat/general/join`, body: JSON.stringify({ senderName: user.name, senderEmail: user.email, type: 'JOIN' }) })
      },
      onDisconnect: () => setConnected(false)
    })
    client.activate()
    clientRef.current = client
    return () => client.deactivate()
  }, [])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [globalMessages, privateMessages])

  const loadConversation = async (otherUser) => {
    setSelectedUser(otherUser)
    const res = await axios.get(`${API}/messages/conversation/${user.id}/${otherUser.id}`)
    setPrivateMessages(res.data)
  }

  const sendGlobal = () => {
    if (!input.trim() || !connected) return
    clientRef.current.publish({ destination: `/app/chat/general`, body: JSON.stringify({ senderName: user.name, senderEmail: user.email, content: input, type: 'CHAT' }) })
    setInput('')
  }

  const sendPrivate = () => {
    if (!input.trim() || !selectedUser || !connected) return
    clientRef.current.publish({ destination: `/app/private`, body: JSON.stringify({ senderId: user.id, receiverId: selectedUser.id, content: input }) })
    setInput('')
  }

  return (
    <div style={{height:'calc(100vh - 60px)', display:'flex', background:'#f0f2f5'}}>

      <div style={{width:340, background:'white', borderRight:'1px solid #e5e7eb', display:'flex', flexDirection:'column'}}>
        <div style={{padding:'16px 20px', borderBottom:'1px solid #f3f4f6'}}>
          <h2 style={{margin:'0 0 12px', fontSize:18, fontWeight:700, color:'#111'}}>Mensajes</h2>
          <div style={{display:'flex', gap:4, background:'#f3f4f6', borderRadius:10, padding:3}}>
            {[['private','💬 Privados'], ['global','🌐 Global']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} style={{
                flex:1, padding:'7px 0', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight:500,
                background: tab === t ? 'white' : 'transparent',
                color: tab === t ? '#111' : '#6b7280',
                boxShadow: tab === t ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition:'all 0.15s'
              }}>{label}</button>
            ))}
          </div>
        </div>

        <div style={{flex:1, overflowY:'auto'}}>
          {tab === 'private' && users.map(u => (
            <div key={u.id} onClick={() => loadConversation(u)} style={{
              padding:'12px 20px', cursor:'pointer', display:'flex', alignItems:'center', gap:12,
              background: selectedUser?.id === u.id ? '#f0f0ff' : 'white',
              borderBottom:'1px solid #f9fafb', transition:'background 0.1s'
            }}
            onMouseOver={e => { if(selectedUser?.id !== u.id) e.currentTarget.style.background='#f9fafb' }}
            onMouseOut={e => { if(selectedUser?.id !== u.id) e.currentTarget.style.background='white' }}>
              <div style={{position:'relative'}}>
                <Avatar name={u.name} size={44}/>
                <div style={{position:'absolute', bottom:1, right:1, width:11, height:11,
                  borderRadius:'50%', background:'#22c55e', border:'2px solid white'}}/>
              </div>
              <div style={{flex:1, minWidth:0}}>
                <div style={{fontWeight:600, fontSize:14, color:'#111'}}>{u.name}</div>
                <div style={{fontSize:12, color:'#9ca3af', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
                  {u.bio || 'Toca para chatear'}
                </div>
              </div>
            </div>
          ))}

          {tab === 'global' && (
            <div style={{padding:'16px 20px'}}>
              <div style={{display:'flex', alignItems:'center', gap:10, padding:'12px 16px',
                background:'#f0f0ff', borderRadius:12, cursor:'pointer', border:'1px solid #e0e7ff'}}>
                <div style={{width:44, height:44, borderRadius:'50%', background:'#4f46e5',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:20}}>🌐</div>
                <div>
                  <div style={{fontWeight:600, fontSize:14, color:'#111'}}>Chat general</div>
                  <div style={{fontSize:12, color:'#6b7280'}}>{globalMessages.length} mensajes</div>
                </div>
                <div style={{marginLeft:'auto', width:8, height:8, borderRadius:'50%',
                  background: connected ? '#22c55e' : '#ef4444'}}/>
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{flex:1, display:'flex', flexDirection:'column'}}>
        {tab === 'private' && !selectedUser && (
          <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#9ca3af', gap:12}}>
            <div style={{width:72, height:72, borderRadius:'50%', background:'#f3f4f6',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:32}}>💬</div>
            <p style={{margin:0, fontWeight:500, color:'#374151'}}>Selecciona una conversación</p>
            <p style={{margin:0, fontSize:13}}>Elige un usuario del panel izquierdo</p>
          </div>
        )}

        {tab === 'private' && selectedUser && (
          <>
            <div style={{padding:'12px 20px', background:'white', borderBottom:'1px solid #e5e7eb',
              display:'flex', alignItems:'center', gap:12}}>
              <Avatar name={selectedUser.name} size={40}/>
              <div>
                <div style={{fontWeight:600, fontSize:15, color:'#111'}}>{selectedUser.name}</div>
                <div style={{fontSize:12, color:'#22c55e', fontWeight:500}}>● En línea · tiempo real</div>
              </div>
            </div>

            <div style={{flex:1, overflowY:'auto', padding:'20px 24px', display:'flex', flexDirection:'column', gap:4}}>
              {privateMessages.length === 0 && (
                <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center',
                  justifyContent:'center', color:'#9ca3af', gap:8}}>
                  <Avatar name={selectedUser.name} size={56}/>
                  <p style={{margin:0, fontWeight:500, color:'#374151'}}>Empieza la conversación con {selectedUser.name}</p>
                  <p style={{margin:0, fontSize:13}}>Los mensajes son privados y en tiempo real</p>
                </div>
              )}
              {privateMessages.map((m, i) => {
                const isMine = m.sender?.id === user.id
                const showAvatar = !isMine && (i === 0 || privateMessages[i-1]?.sender?.id !== m.sender?.id)
                return (
                  <div key={i} style={{display:'flex', flexDirection: isMine ? 'row-reverse' : 'row',
                    alignItems:'flex-end', gap:8, marginBottom:2}}>
                    {!isMine && (
                      <div style={{width:28, flexShrink:0}}>
                        {showAvatar && <Avatar name={m.sender?.name || selectedUser.name} size={28}/>}
                      </div>
                    )}
                    <div style={{maxWidth:'65%'}}>
                      <div style={{
                        padding:'10px 14px', borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        fontSize:14, lineHeight:1.5,
                        background: isMine ? '#4f46e5' : 'white',
                        color: isMine ? 'white' : '#111',
                        boxShadow:'0 1px 2px rgba(0,0,0,0.08)'
                      }}>
                        {m.content}
                      </div>
                      <div style={{fontSize:11, color:'#9ca3af', marginTop:3,
                        textAlign: isMine ? 'right' : 'left', padding:'0 4px'}}>
                        {formatTime(m.createdAt)}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef}/>
            </div>

            <div style={{padding:'12px 20px', background:'white', borderTop:'1px solid #e5e7eb'}}>
              <div style={{display:'flex', alignItems:'center', gap:10, background:'#f3f4f6',
                borderRadius:24, padding:'6px 6px 6px 16px'}}>
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendPrivate()}
                  placeholder={`Mensaje para ${selectedUser.name}...`}
                  style={{flex:1, border:'none', background:'transparent', fontSize:14,
                    outline:'none', color:'#111'}}/>
                <button onClick={sendPrivate} disabled={!input.trim()}
                  style={{width:36, height:36, borderRadius:'50%', border:'none', cursor:'pointer',
                    background: input.trim() ? '#4f46e5' : '#e5e7eb',
                    color: input.trim() ? 'white' : '#9ca3af',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:16, transition:'all 0.15s', flexShrink:0}}>
                  ➤
                </button>
              </div>
            </div>
          </>
        )}

        {tab === 'global' && (
          <>
            <div style={{padding:'12px 20px', background:'white', borderBottom:'1px solid #e5e7eb',
              display:'flex', alignItems:'center', gap:12}}>
              <div style={{width:40, height:40, borderRadius:'50%', background:'#4f46e5',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:18}}>🌐</div>
              <div>
                <div style={{fontWeight:600, fontSize:15, color:'#111'}}>Chat general</div>
                <div style={{fontSize:12, color: connected ? '#22c55e' : '#ef4444', fontWeight:500}}>
                  {connected ? '● Conectado' : '○ Desconectado'}
                </div>
              </div>
            </div>

            <div style={{flex:1, overflowY:'auto', padding:'20px 24px', display:'flex', flexDirection:'column', gap:4}}>
              {globalMessages.length === 0 && (
                <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center',
                  justifyContent:'center', color:'#9ca3af', gap:8}}>
                  <div style={{fontSize:48}}>👋</div>
                  <p style={{margin:0, fontWeight:500, color:'#374151'}}>Sé el primero en escribir</p>
                </div>
              )}
              {globalMessages.map((m, i) => {
                const isMine = m.senderEmail === user.email
                if (m.type === 'JOIN') return (
                  <div key={i} style={{textAlign:'center', margin:'8px 0'}}>
                    <span style={{fontSize:12, color:'#9ca3af', background:'#f3f4f6',
                      padding:'4px 12px', borderRadius:20}}>{m.content}</span>
                  </div>
                )
                return (
                  <div key={i} style={{display:'flex', flexDirection: isMine ? 'row-reverse' : 'row',
                    alignItems:'flex-end', gap:8, marginBottom:2}}>
                    {!isMine && <Avatar name={m.senderName} size={28}/>}
                    <div style={{maxWidth:'65%'}}>
                      {!isMine && <div style={{fontSize:11, color:'#6b7280', marginBottom:3, paddingLeft:4}}>{m.senderName}</div>}
                      <div style={{
                        padding:'10px 14px', fontSize:14, lineHeight:1.5,
                        borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: isMine ? '#4f46e5' : 'white',
                        color: isMine ? 'white' : '#111',
                        boxShadow:'0 1px 2px rgba(0,0,0,0.08)'
                      }}>
                        {m.content}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef}/>
            </div>

            <div style={{padding:'12px 20px', background:'white', borderTop:'1px solid #e5e7eb'}}>
              <div style={{display:'flex', alignItems:'center', gap:10, background:'#f3f4f6',
                borderRadius:24, padding:'6px 6px 6px 16px'}}>
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendGlobal()}
                  placeholder="Escribe un mensaje..." disabled={!connected}
                  style={{flex:1, border:'none', background:'transparent', fontSize:14, outline:'none', color:'#111'}}/>
                <button onClick={sendGlobal} disabled={!input.trim() || !connected}
                  style={{width:36, height:36, borderRadius:'50%', border:'none', cursor:'pointer',
                    background: input.trim() && connected ? '#4f46e5' : '#e5e7eb',
                    color: input.trim() && connected ? 'white' : '#9ca3af',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:16, transition:'all 0.15s', flexShrink:0}}>
                  ➤
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
