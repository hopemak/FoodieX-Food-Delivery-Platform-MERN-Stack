import React, { useEffect } from 'react'
import Navbar from './components/Navbar/Navbar'
import Sidebar from './components/Sidebar/Sidebar'
import { Routes, Route, Navigate } from 'react-router-dom'
import Add from './pages/Add/Add'
import List from './pages/List/List'
import Order from './pages/Order/Order'
import Dashboard from './pages/Dashboard/Dashboard'
import Reviews from './pages/Reviews/Reviews'
import ServiceRatings from './pages/ServiceRatings/ServiceRatings'
import Messages from './pages/Messages/Messages'
import Promos from './pages/Promos/Promos'
import Users from './pages/Users/Users'
import Settings from './pages/Settings/Settings'
import Categories from './pages/Categories/Categories'
import Tables from './pages/Tables/Tables'
import TableManagement from './pages/TableManagement/TableManagement'
import Kitchen from './pages/Kitchen/Kitchen'
import { SITE_URL } from './config'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'

// No login form here: everyone signs in on the customer site, admins are sent back to this panel.
const GoToSiteLogin = () => {
  const { token } = useAuth()
  useEffect(() => {
    if (!token) window.location.href = `${SITE_URL}/?login=1`
  }, [token])
  return token ? <Navigate to="/orders" replace /> : null
}

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth()
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

const AppContent = () => {
  const { token } = useAuth()
  return (
    <div>
      {token && <Navbar />}
      {token && <hr />}
      <div className="app-content">
        {token && <Sidebar />}
        <Routes>
          <Route path="/login" element={<GoToSiteLogin />} />
          <Route path="/add" element={
            <ProtectedRoute>
              <Add />
            </ProtectedRoute>
          } />
          <Route path="/list" element={
            <ProtectedRoute>
              <List />
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <Order />
            </ProtectedRoute>
          } />
          <Route path="/reviews" element={
            <ProtectedRoute>
              <Reviews />
            </ProtectedRoute>
          } />
          <Route path="/service-ratings" element={
            <ProtectedRoute>
              <ServiceRatings />
            </ProtectedRoute>
          } />
          <Route path="/messages" element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          } />
          <Route path="/promos" element={
            <ProtectedRoute>
              <Promos />
            </ProtectedRoute>
          } />
          <Route path="/users" element={
            <ProtectedRoute>
              <Users />
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          } />
          <Route path="/categories" element={
            <ProtectedRoute>
              <Categories />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/tables" element={
            <ProtectedRoute>
              <Tables />
            </ProtectedRoute>
          } />
          <Route path="/table-management" element={
            <ProtectedRoute>
              <TableManagement />
            </ProtectedRoute>
          } />
          <Route path="/kitchen" element={<Kitchen />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App