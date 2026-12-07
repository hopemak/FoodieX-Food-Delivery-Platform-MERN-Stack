import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import { API_URL } from '../config'
import { useAuth } from './AuthContext'

const NotificationContext = createContext({ pendingCount: 0 })

export const useNotifications = () => useContext(NotificationContext)

export const NotificationProvider = ({ children }) => {
  const { token } = useAuth()
  const [pendingCount, setPendingCount] = useState(0)

  const fetchPending = async () => {
    if (!token) return
    try {
      const res = await axios.get(`${API_URL}/api/orders/admin`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const count = (res.data || []).filter(o => o.status === 'pending').length
      setPendingCount(count)
    } catch {
      // silent — network may be down temporarily
    }
  }

  useEffect(() => {
    if (!token) return
    fetchPending()
    const interval = setInterval(fetchPending, 30000)
    return () => clearInterval(interval)
  }, [token])

  return (
    <NotificationContext.Provider value={{ pendingCount }}>
      {children}
    </NotificationContext.Provider>
  )
}
