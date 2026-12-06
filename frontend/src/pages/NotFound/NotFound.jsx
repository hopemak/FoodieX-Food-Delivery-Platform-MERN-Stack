import React from 'react'
import './NotFound.css'
import { useNavigate } from 'react-router-dom'

const NotFound = () => {
  const navigate = useNavigate()
  return (
    <div className="notfound-page">
      <div className="notfound-emoji">🍽️</div>
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>Looks like this page went out for delivery and never came back.</p>
      <button onClick={() => navigate('/')}>Back to Home</button>
    </div>
  )
}
export default NotFound
