import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'
import './Categories.css'

const Categories = () => {
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [newName, setNewName] = useState('')
  const [msg, setMsg] = useState('')
  const auth = { headers: { Authorization: `Bearer ${token}` } }

  const load = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/categories/all`, auth)
      setList(res.data.data || [])
    } catch { setMsg('Could not load categories') }
  }

  useEffect(() => { load() }, [token])

  const add = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    try {
      await axios.post(`${API_URL}/api/categories`, { name: newName.trim() }, auth)
      setNewName('')
      setMsg('')
      load()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to add')
    }
  }

  const rename = async (cat) => {
    const name = window.prompt('New name:', cat.name)
    if (!name || name === cat.name) return
    try {
      await axios.put(`${API_URL}/api/categories/${cat._id}`, { name }, auth)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to rename')
    }
  }

  const toggleActive = async (cat) => {
    try {
      await axios.put(`${API_URL}/api/categories/${cat._id}`, { active: !cat.active }, auth)
      load()
    } catch { alert('Failed') }
  }

  const remove = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return
    try {
      await axios.delete(`${API_URL}/api/categories/${cat._id}`, auth)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete')
    }
  }

  return (
    <div className="cats-page add">
      <h3>Menu Categories</h3>

      <form className="cat-add-form" onSubmit={add}>
        <input
          type="text"
          placeholder="New category name (e.g. Coffee)"
          value={newName}
          onChange={e => setNewName(e.target.value)}
        />
        <button type="submit">+ Add Category</button>
      </form>
      {msg && <p className="cat-msg">{msg}</p>}

      <div className="cats-list">
        {list.map(c => (
          <div key={c._id} className={`cat-row ${c.active ? '' : 'inactive'}`}>
            <span className="cat-name">{c.name}</span>
            <span className={`cat-status ${c.active ? 'on' : 'off'}`}>{c.active ? 'Visible' : 'Hidden'}</span>
            <div className="cat-actions">
              <button onClick={() => rename(c)}>✏️ Rename</button>
              <button onClick={() => toggleActive(c)}>{c.active ? 'Hide' : 'Show'}</button>
              <button className="danger" onClick={() => remove(c)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Categories
