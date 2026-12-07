import React, { useState } from 'react'
import './LoginPopup.css'
import { assets } from '../../assets/assets'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_URL, API_URL } from '../../config'
import { useLang } from '../../i18n/LanguageContext'
import { useToast } from '../Toast/Toast'
import axios from 'axios'

const LoginPopup = ({ setShowLogin }) => {
  const [currState, setCurrState] = useState("Login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const [forgotMode, setForgotMode] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMsg, setForgotMsg] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  const { login, register } = useAuth()
  const { t } = useLang()
  const { show } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    let result
    if (currState === "Login") {
      result = await login(email, password)
    } else {
      result = await register(name, email, password)
    }

    setLoading(false)

    if (result.success) {
      show(currState === "Login" ? t('loginOk') : t('registerOk'), 'success')
      if (result.isAdmin) {
        window.location.href = `${ADMIN_URL}/#token=${result.token}`
        return
      }
      setShowLogin(false)
    } else {
      setError(result.message)
    }
  }

  const handleForgot = async (e) => {
    e.preventDefault()
    setForgotLoading(true)
    setForgotMsg('')
    try {
      await axios.post(`${API_URL}/api/user/forgot-password`, { email: forgotEmail })
      setForgotMsg('✅ If that email is registered, a reset link has been sent.')
    } catch {
      setForgotMsg('❌ Something went wrong. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  return (
    <div className='login-popup' onClick={(e) => e.target === e.currentTarget && setShowLogin(false)}>
      <form className="login-popup-container" onSubmit={handleSubmit}>
        <div className="login-popup-title">
          <h2>{currState === "Login" ? t('login') : t('signUp')}</h2>
          <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt="Close" />
        </div>
        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <input type="text" placeholder={t('yourName')} value={name}
              onChange={(e) => setName(e.target.value)} required />
          )}
          <input type="email" placeholder={t('yourEmail')} value={email}
            onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder={t('password')} value={password}
            onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {currState === "Login" && !forgotMode && (
          <p style={{textAlign:'right',margin:'-10px 0 0'}}>
            <span onClick={() => setForgotMode(true)} style={{color:'var(--gold)',cursor:'pointer',fontSize:13}}>
              Forgot password?
            </span>
          </p>
        )}
        {error && <p className="error-message">{error}</p>}
        {forgotMode && (
          <form onSubmit={handleForgot} style={{display:'flex',flexDirection:'column',gap:10,marginTop:-8}}>
            <p style={{color:'var(--brown)',fontWeight:600,margin:0}}>Enter your email to receive a reset link:</p>
            <input
              type="email"
              placeholder="Your email"
              value={forgotEmail}
              onChange={e => setForgotEmail(e.target.value)}
              required
              style={{padding:'11px 14px',borderRadius:10,border:'1.5px solid #ddd0be',fontSize:14,outline:'none'}}
            />
            {forgotMsg && <p style={{fontSize:13,color: forgotMsg.startsWith('✅') ? '#0a6644' : '#c0392b',margin:0}}>{forgotMsg}</p>}
            <button type="submit" disabled={forgotLoading} style={{background:'var(--brown)',color:'var(--cream)',border:'none',padding:'12px',borderRadius:10,fontWeight:700,cursor:'pointer'}}>
              {forgotLoading ? 'Sending…' : 'Send Reset Link'}
            </button>
            <span onClick={() => { setForgotMode(false); setForgotMsg('') }} style={{color:'var(--gold)',cursor:'pointer',fontSize:13,textAlign:'center'}}>
              ← Back to login
            </span>
          </form>
        )}
        <button type="submit" disabled={loading}>
          {loading ? t('wait') : (currState === "Sign Up" ? t('createAccount') : t('login'))}
        </button>
        <div className="login-popup-condition">
          <input type="checkbox" required />
          <p>{t('terms')}</p>
        </div>
        {currState === "Login" ? (
          <p>{t('noAccount')} <span onClick={() => { setCurrState("Sign Up"); setError("") }}>{t('clickHere')}</span></p>
        ) : (
          <p>{t('haveAccount')} <span onClick={() => { setCurrState("Login"); setError("") }}>{t('loginHere')}</span></p>
        )}
      </form>
    </div>
  )
}

export default LoginPopup
