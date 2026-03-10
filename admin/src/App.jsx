import React from 'react'
import Navbar from './components/Navbar/Navbar'
import Sidebar from './components/Sidebar/Sidebar'
import { Routes, Route, Navigate } from 'react-router-dom'
import Add from './pages/Add/Add'
import List from './pages/List/List'
import Order from './pages/Order/Order'
import Login from './pages/Login/Login'
import { AuthProvider, useAuth } from './context/AuthContext'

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
          <Route path="/login" element={<Login />} />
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
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App