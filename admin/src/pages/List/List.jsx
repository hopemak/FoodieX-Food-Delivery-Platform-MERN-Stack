import React, { useEffect, useState } from 'react'
import './List.css'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'

const CATEGORIES = ['Salad','Rolls','Deserts','Sandwich','Cake','Pure Veg','Pasta','Noodles']

const EditModal = ({ item, token, onClose, onSaved }) => {
  const [data, setData] = useState({
    name: item.name,
    description: item.description,
    price: item.price,
    category: item.category,
  })
  const [image, setImage] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setData(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('id', item._id)
      fd.append('name', data.name)
      fd.append('description', data.description)
      fd.append('price', data.price)
      fd.append('category', data.category)
      fd.append('nameAm', data.nameAm || '')
      fd.append('nameOm', data.nameOm || '')
      fd.append('descAm', data.descAm || '')
      fd.append('descOm', data.descOm || '')
      if (image) fd.append('image', image)

      const res = await axios.post(`${API_URL}/api/food/update`, fd, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.data.success) {
        onSaved()
        onClose()
      } else {
        setError(res.data.message || 'Update failed')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving changes')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="edit-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="edit-modal">
        <div className="edit-modal-header">
          <h3>Edit Food Item</h3>
          <button className="edit-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="edit-modal-form">
          <div className="edit-img-row">
            <img
              src={image ? URL.createObjectURL(image) : `${API_URL}/images/${item.image}`}
              alt={item.name}
              className="edit-preview-img"
            />
            <label className="edit-img-label">
              Change Image
              <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files[0])} />
            </label>
          </div>

          <label>Name
            <input name="name" value={data.name} onChange={handleChange} required />
          </label>
          <label>Description
            <textarea name="description" value={data.description} onChange={handleChange} rows={3} required />
          </label>
          <div className="edit-row-two">
            <label>Category
              <select name="category" value={data.category} onChange={handleChange}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label>Price (Birr)
              <input name="price" type="number" value={data.price} onChange={handleChange} required />
            </label>
          </div>

          <div className="edit-row-two" style={{gridTemplateColumns:'1fr'}}>
            <label>Amharic Name (አማርኛ)
              <input name="nameAm" value={data.nameAm || ''} onChange={handleChange} placeholder="Optional" />
            </label>
            <label>Afaan Oromoo Name
              <input name="nameOm" value={data.nameOm || ''} onChange={handleChange} placeholder="Optional" />
            </label>
          </div>

          {error && <p className="edit-error">{error}</p>}

          <div className="edit-modal-actions">
            <button type="button" className="edit-cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="edit-save-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const List = () => {
  const url = API_URL
  const { token } = useAuth()
  const [list, setList] = useState([])
  const [editItem, setEditItem] = useState(null)

  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list?admin=1`)
      if (response.data.success) setList(response.data.data)
    } catch (error) {
      console.log('Error:', error)
    }
  }

  const removeFood = async (foodId) => {
    if (!window.confirm('Remove this item?')) return
    try {
      await axios.post(`${url}/api/food/remove`, { id: foodId }, { headers: { Authorization: `Bearer ${token}` } })
      await fetchList()
    } catch {
      alert('Error removing item')
    }
  }

  const toggleAvailability = async (foodId) => {
    try {
      await axios.post(`${url}/api/food/toggle-availability`, { id: foodId }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await fetchList()
    } catch {
      alert('Error toggling availability')
    }
  }

  const toggleFeatured = async (foodId) => {
    try {
      await axios.post(`${url}/api/food/toggle-featured`, { id: foodId }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await fetchList()
    } catch {
      alert('Error toggling featured')
    }
  }

  const handleSetStock = async (foodId, currentStock) => {
    const input = window.prompt(
      'Set stock (number = limited, blank = unlimited, 0 = out of stock):',
      currentStock === null ? '' : String(currentStock)
    )
    if (input === null) return
    const qty = input.trim() === '' ? null : Number(input.trim())
    if (input.trim() !== '' && (isNaN(qty) || qty < 0)) {
      alert('Enter a valid number or leave blank for unlimited')
      return
    }
    try {
      await axios.post(`${url}/api/food/set-stock`, { id: foodId, stock: qty }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await fetchList()
    } catch { alert('Error setting stock') }
  }

  useEffect(() => { fetchList() }, [])

  return (
    <div className="list add flex-col">
      <p>All Foods List</p>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Status</b>
          <b>Featured</b>
          <b>Stock</b>
          <b>Edit</b>
          <b>Remove</b>
        </div>
        {list.map((item) => (
          <div key={item._id} className="list-table-format">
            <img src={`${url}/images/${item.image}`} alt="" />
            <p>{item.name}</p>
            <p>{item.category}</p>
            <p>{formatBirr(item.price)}</p>
            <p>
              <span
                className={item.available !== false ? 'avail-badge avail-on' : 'avail-badge avail-off'}
                onClick={() => toggleAvailability(item._id)}
                title="Click to toggle"
                style={{ cursor: 'pointer' }}
              >
                {item.available !== false ? '✅ In Stock' : '❌ Out of Stock'}
              </span>
            </p>
            <p>
              <span
                className={item.featured ? 'avail-badge avail-on' : 'avail-badge avail-off'}
                onClick={() => toggleFeatured(item._id)}
                title="Click to toggle featured"
                style={{ cursor: 'pointer' }}
              >
                {item.featured ? '⭐ Featured' : '☆ Normal'}
              </span>
            </p>
            <p className="edit-link" onClick={() => setEditItem(item)}>✏️ Edit</p>
            <p>
              <span
                className={
                  item.stock === null ? 'avail-badge avail-on' :
                  item.stock === 0 ? 'avail-badge avail-off' : 'avail-badge avail-on'
                }
                onClick={() => handleSetStock(item._id, item.stock)}
                title="Click to set stock"
                style={{ cursor: 'pointer' }}
              >
                {item.stock === null ? '∞ Unlimited' :
                 item.stock === 0 ? '0 Out of stock' :
                 `${item.stock} left`}
              </span>
            </p>
            <p className="cursor" onClick={() => removeFood(item._id)}>✕</p>
          </div>
        ))}
      </div>

      {editItem && (
        <EditModal
          item={editItem}
          token={token}
          onClose={() => setEditItem(null)}
          onSaved={fetchList}
        />
      )}
    </div>
  )
}

export default List
