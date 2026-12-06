import React, { useState } from 'react'
import './LoginPopup.css'
import { assets } from '../../assets/assets'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_URL } from '../../config'
import { useLang } from '../../i18n/LanguageContext'
import { useToast } from '../Toast/Toast'

const LoginPopup = ({ setShowLogin }) => {
  const [currState, setCurrState] = useState("Login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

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
        {error && <p className="error-message">{error}</p>}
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
