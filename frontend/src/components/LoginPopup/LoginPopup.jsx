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
  const [name, setName]       = useState("")
  const [email, setEmail]     = useState("")
  const [password, setPassword] = useState("")
  const [error, setError]     = useState("")
  const [loading, setLoading] = useState(false)

  // Forgot password — completely separate state, no nested form
  const [forgotMode, setForgotMode]     = useState(false)
  const [forgotEmail, setForgotEmail]   = useState('')
  const [forgotMsg, setForgotMsg]       = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  const { login, register } = useAuth()
  const { t } = useLang()
  const { show } = useToast()

  /* ── Main login / register submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const result = currState === "Login"
      ? await login(email, password)
      : await register(name, email, password)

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

  /* ── Forgot password submit ── */
  const handleForgot = async (e) => {
    e.preventDefault()
    setForgotLoading(true)
    setForgotMsg('')
    try {
      await axios.post(`${API_URL}/api/user/forgot-password`, { email: forgotEmail })
      setForgotMsg('✅ Reset link sent! Check your inbox.')
    } catch {
      setForgotMsg('❌ Something went wrong. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  /* ── Forgot password view ── */
  if (forgotMode) {
    return (
      <div className='login-popup' onClick={(e) => e.target === e.currentTarget && setShowLogin(false)}>
        <form className="login-popup-container" onSubmit={handleForgot}>
          <div className="login-popup-title">
            <h2>Reset Password</h2>
            <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt="Close" />
          </div>
          <div className="login-popup-inputs">
            <input
              type="email"
              placeholder="Your email address"
              value={forgotEmail}
              onChange={e => setForgotEmail(e.target.value)}
              required
            />
          </div>
          {forgotMsg && (
            <p className={forgotMsg.startsWith('✅') ? 'success-message' : 'error-message'}>
              {forgotMsg}
            </p>
          )}
          <button type="submit" disabled={forgotLoading}>
            {forgotLoading ? 'Sending…' : 'Send Reset Link'}
          </button>
          <p style={{textAlign:'center'}}>
            <span
              onClick={() => { setForgotMode(false); setForgotMsg('') }}
              style={{ color:'var(--gold)', cursor:'pointer', fontSize:13 }}
            >
              ← Back to Login
            </span>
          </p>
        </form>
      </div>
    )
  }

  /* ── Login / Register view ── */
  return (
    <div className='login-popup' onClick={(e) => e.target === e.currentTarget && setShowLogin(false)}>
      <form className="login-popup-container" onSubmit={handleSubmit}>
        <div className="login-popup-title">
          <h2>{currState === "Login" ? t('login') : t('signUp')}</h2>
          <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt="Close" />
        </div>

        <div className="login-popup-inputs">
          {currState === "Sign Up" && (
            <input
              type="text"
              placeholder={t('yourName')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder={t('yourEmail')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder={t('password')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Forgot password link — only on login */}
        {currState === "Login" && (
          <p style={{ textAlign:'right', margin:'-8px 0 0' }}>
            <span
              onClick={() => { setForgotMode(true); setError('') }}
              style={{ color:'var(--gold)', cursor:'pointer', fontSize:13 }}
            >
              Forgot password?
            </span>
          </p>
        )}

        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? t('wait') : currState === "Sign Up" ? t('createAccount') : t('login')}
        </button>

        <div className="login-popup-condition">
          <input type="checkbox" required />
          <p>{t('terms')}</p>
        </div>

        {currState === "Login" ? (
          <p>
            {t('noAccount')}{' '}
            <span onClick={() => { setCurrState("Sign Up"); setError("") }}>{t('clickHere')}</span>
          </p>
        ) : (
          <p>
            {t('haveAccount')}{' '}
            <span onClick={() => { setCurrState("Login"); setError("") }}>{t('loginHere')}</span>
          </p>
        )}
      </form>
    </div>
  )
}

export default LoginPopup
