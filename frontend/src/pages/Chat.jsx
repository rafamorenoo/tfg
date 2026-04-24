import { useState, useEffect, useRef } from 'react'
import { Client } from '@stomp/stompjs'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const API_WS = API.replace('/api','').replace('https://','wss://').replace('http://','ws://')

export default function Chat() {
  const [tab, setTab] = useState('global')
  const [globalMessages, setGlobalMessages] = useState([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [privateMessages, setPrivateMessages] = useState([])
  const [privateInput, setPrivateInput] = useState('')
  const clientRef = useRef(null)
  const bottomRef = useRef(null)
  const user = JSON.parse(localStorage.getItem('user') || '{"name":"Anónimo","email":"","id":1}')

  useEffect(() => {
    axios.get(`${API}/users`).then(res =>
      setUsers(res.data.filter(u => u.id !== user.id))
    )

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
            const exists = prev.some(m =>
              m.content === data.content &&
              m.sender?.id === data.senderId
            )
            if (exists) return prev
            return [...prev, {
              content: data.content,
              sender: { id: data.senderId, name: data.senderName },
              receiver: { id: data.receiverId }
            }]
          })
        })

        client.publish({
          destination: `/app/chat/general/join`,
          body: JSON.stringify({ senderName: user.name, senderEmail: user.email, type: 'JOIN' })
        })
      },
      onDisconnect: () => setConnected(false)
    })
    client.activate()
    clientRef.current = client
    return () => client.deactivate()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [globalMessages, privateMessages])

  const loadConversation = async (otherUser) => {
    setSelectedUser(otherUser)
    setTab('private')
    const res = await axios.get(`${API}/messages/conversation/${user.id}/${otherUser.id}`)
    setPrivateMessages(res.data.map(m => ({
      content: m.content,
      sender: m.sender,
      receiver: m.receiver
    })))
  }

  const sendGlobal = () => {
    if (!input.trim() || !connected) return
    clientRef.current.publish({
      destination: `/app/chat/general`,
      body: JSON.stringify({ senderName: user.name, senderEmail: user.email, content: input, type: 'CHAT' })
    })
    setInput('')
  }

  const sendPrivate = () => {
    if (!privateInput.trim() || !selectedUser || !connected) return
    clientRef.current.publish({
      destination: `/app/private`,
      body: JSON.stringify({
        senderId: user.id,
        receiverId: selectedUser.id,
        content: privateInput
      })
    })
    setPrivateInput('')
  }

  const tabStyle = (t) => ({
    padding:'8px 20px', cursor:'pointer', border:'none', borderRadius:'8px 8px 0 0',
    background: tab === t ? '#4f46e5' : '#f3f4f6',
    color: tab === t ? 'white' : '#6b7280',
    fontWeight: tab === t ? 600 : 400, fontSize:14
  })

  return (
    <div style={{maxWidth:680, margin:'32px auto', padding:24}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
        <h2 style={{margin:0}}>Mensajes</h2>
        <span style={{fontSize:12, padding:'4px 10px', borderRadius:12,
          background: connected ? '#d1fae5' : '#fee2e2',
          color: connected ? '#065f46' : '#991b1b'}}>
          {connected ? '● Conectado' : '○ Desconectado'}
        </span>
      </div>

      <div style={{display:'flex', gap:4}}>
        <button style={tabStyle('global')} onClick={() => setTab('global')}>🌐 Chat global</button>
        <button style={tabStyle('private')} onClick={() => setTab('private')}>💬 Mensajes privados</button>
      </div>

      <div style={{border:'1px solid #e5e7eb', borderRadius:'0 8px 8px 8px', overflow:'hidden'}}>
        {tab === 'global' && (
          <div style={{padding:16}}>
            <div style={{height:340, overflowY:'auto', marginBottom:12,
              background:'#f9fafb', borderRadius:8, padding:12}}>
              {globalMessages.length === 0 && (
                <p style={{color:'#9ca3af', textAlign:'center', marginTop:60}}>
                  Sé el primero en escribir...
                </p>
              )}
              {globalMessages.map((m, i) => (
                <div key={i} style={{marginBottom:10, display:'flex',
                  flexDirection: m.senderEmail === user.email ? 'row-reverse' : 'row', gap:8}}>
                  {m.type === 'JOIN' ? (
                    <div style={{width:'100%', textAlign:'center', fontSize:11,
                      color:'#9ca3af', fontStyle:'italic'}}>{m.content}</div>
                  ) : (
                    <div style={{maxWidth:'70%'}}>
                      <div style={{fontSize:11, color:'#9ca3af', marginBottom:2,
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
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendGlobal()}
                placeholder="Mensaje global..." disabled={!connected}
                style={{flex:1, padding:10, borderRadius:6, border:'1px solid #e5e7eb'}}/>
              <button onClick={sendGlobal} disabled={!connected}
                style={{padding:'10px 18px', background:'#4f46e5', color:'white',
                  border:'none', borderRadius:6, cursor:'pointer'}}>
                Enviar
              </button>
            </div>
          </div>
        )}

        {tab === 'private' && (
          <div style={{display:'flex', height:420}}>
            <div style={{width:180, borderRight:'1px solid #e5e7eb', overflowY:'auto', padding:8}}>
              <p style={{fontSize:12, color:'#9ca3af', margin:'4px 8px 8px'}}>Usuarios</p>
              {users.map(u => (
                <div key={u.id} onClick={() => loadConversation(u)}
                  style={{padding:'10px 12px', borderRadius:8, cursor:'pointer', marginBottom:4,
                    background: selectedUser?.id === u.id ? '#ede9fe' : 'transparent',
                    display:'flex', alignItems:'center', gap:8}}>
                  <div style={{width:32, height:32, borderRadius:'50%', background:'#ede9fe',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontWeight:700, color:'#4f46e5', fontSize:13, flexShrink:0}}>
                    {u.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{fontSize:13, fontWeight:500}}>{u.name}</div>
                    <div style={{fontSize:11, color:'#9ca3af'}}>{u.location}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{flex:1, display:'flex', flexDirection:'column', padding:12}}>
              {!selectedUser ? (
                <div style={{flex:1, display:'flex', alignItems:'center',
                  justifyContent:'center', color:'#9ca3af', flexDirection:'column', gap:8}}>
                  <div style={{fontSize:32}}>💬</div>
                  <p>Selecciona un usuario para chatear</p>
                </div>
              ) : (
                <>
                  <div style={{padding:'8px 0 12px', borderBottom:'1px solid #e5e7eb',
                    fontWeight:600, fontSize:15, display:'flex', alignItems:'center', gap:8}}>
                    <div style={{width:28, height:28, borderRadius:'50%', background:'#ede9fe',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      color:'#4f46e5', fontWeight:700, fontSize:12}}>
                      {selectedUser.name?.charAt(0).toUpperCase()}
                    </div>
                    {selectedUser.name}
                    <span style={{fontSize:11, color:'#10b981', marginLeft:4, fontWeight:400}}>
                      ● tiempo real
                    </span>
                  </div>
                  <div style={{flex:1, overflowY:'auto', padding:'12px 0'}}>
                    {privateMessages.length === 0 && (
                      <p style={{color:'#9ca3af', textAlign:'center', marginTop:40, fontSize:13}}>
                        Sin mensajes aún. ¡Empieza la conversación!
                      </p>
                    )}
                    {privateMessages.map((m, i) => {
                      const isMine = m.sender?.id === user.id
                      return (
                        <div key={i} style={{display:'flex',
                          flexDirection: isMine ? 'row-reverse' : 'row',
                          marginBottom:8, gap:6}}>
                          <div style={{maxWidth:'70%', padding:'8px 12px',
                            borderRadius:12, fontSize:13,
                            background: isMine ? '#4f46e5' : 'white',
                            color: isMine ? 'white' : '#111',
                            border: isMine ? 'none' : '1px solid #e5e7eb'}}>
                            {m.content}
                          </div>
                        </div>
                      )
                    })}
                    <div ref={bottomRef}/>
                  </div>
                  <div style={{display:'flex', gap:8, paddingTop:8,
                    borderTop:'1px solid #e5e7eb'}}>
                    <input value={privateInput}
                      onChange={e => setPrivateInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendPrivate()}
                      placeholder={`Mensaje a ${selectedUser.name}...`}
                      style={{flex:1, padding:8, borderRadius:6,
                        border:'1px solid #e5e7eb', fontSize:13}}/>
                    <button onClick={sendPrivate}
                      style={{padding:'8px 16px', background:'#4f46e5', color:'white',
                        border:'none', borderRadius:6, cursor:'pointer', fontSize:13}}>
                      Enviar
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
