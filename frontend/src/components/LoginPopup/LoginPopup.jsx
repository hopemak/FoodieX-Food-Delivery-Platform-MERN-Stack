import React, { useState } from 'react'
import './LoginPopup.css'
import { assets } from '../../assets/assets'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_URL } from '../../config'
import { useLang } from '../../i18n/LanguageContext'

const LoginPopup = ({ setShowLogin }) => {
  const [currState, setCurrState] = useState("Login")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState("") // 👈 new state

  const { login, register } = useAuth()
  const { t } = useLang()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccessMessage("") // clear previous success message
    setLoading(true)

    let result
    if (currState === "Login") {
      result = await login(email, password)
    } else {
      result = await register(name, email, password)
    }

    setLoading(false)

    if (result.success) {
      // Show success message
      setSuccessMessage(currState === "Login" ? t('loginOk') : t('registerOk'))
      // Close popup after 2 seconds
      if (result.isAdmin) {
        window.location.href = `${ADMIN_URL}/#token=${result.token}`
        return
      }
      setTimeout(() => setShowLogin(false), 2000)
    } else {
      setError(result.message)
    }
  }

  return (
    <div className='login-popup'>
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
        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>} {/* 👈 show success */}
        <button type="submit" disabled={loading}>
          {loading ? t('wait') : (currState === "Sign Up" ? t('createAccount') : t('login'))}
        </button>
        <div className="login-popup-condition">
          <input type="checkbox" required />
          <p>{t('terms')}</p>
        </div>
        {currState === "Login" ? (
          <p>
            {t('noAccount')}{" "}
            <span onClick={() => setCurrState("Sign Up")}>{t('clickHere')}</span>
          </p>
        ) : (
          <p>
            {t('haveAccount')}{" "}
            <span onClick={() => setCurrState("Login")}>{t('loginHere')}</span>
          </p>
        )}
      </form>
    </div>
  )
}

export default LoginPopup