import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { API_URL } from '../../config'

const ResetPassword = () => {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) { setMsg('Passwords do not match.'); return }
    if (password.length < 6) { setMsg('Password must be at least 6 characters.'); return }
    setLoading(true)
    setMsg('')
    try {
      await axios.post(`${API_URL}/api/user/reset-password`, { token, password })
      setDone(true)
    } catch (err) {
      setMsg(err.response?.data?.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) return (
    <div style={wrap}>
      <div style={card}>
        <h2>Invalid Link</h2>
        <p>This password reset link is missing a token.</p>
        <button style={btn} onClick={() => navigate('/')}>Go Home</button>
      </div>
    </div>
  )

  if (done) return (
    <div style={wrap}>
      <div style={card}>
        <div style={{fontSize:48,marginBottom:12}}>✅</div>
        <h2>Password Updated!</h2>
        <p>Your password has been reset. You can now log in with your new password.</p>
        <button style={btn} onClick={() => navigate('/?login=1')}>Log In</button>
      </div>
    </div>
  )

  return (
    <div style={wrap}>
      <div style={card}>
        <h2 style={{color:'#3b2418',marginBottom:6}}>Set New Password</h2>
        <p style={{color:'#9a826a',marginBottom:20,fontSize:14}}>Choose a strong password of at least 6 characters.</p>
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:12}}>
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={input}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            style={input}
          />
          {msg && <p style={{color:'#c0392b',fontSize:13,margin:0}}>{msg}</p>}
          <button type="submit" disabled={loading} style={btn}>
            {loading ? 'Updating…' : 'Set New Password'}
          </button>
        </form>
      </div>
    </div>
  )
}

const wrap = { minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:'#f3e8d2' }
const card = { background:'white', borderRadius:20, padding:'40px 36px', maxWidth:420, width:'100%', textAlign:'center', boxShadow:'0 8px 32px rgba(59,36,24,0.15)' }
const input = { padding:'12px 14px', borderRadius:10, border:'1.5px solid #ddd0be', fontSize:14, outline:'none', width:'100%', boxSizing:'border-box' }
const btn = { background:'#3b2418', color:'#faf3e6', border:'none', padding:'13px', borderRadius:10, fontWeight:700, cursor:'pointer', fontSize:15, marginTop:4, width:'100%' }

export default ResetPassword
