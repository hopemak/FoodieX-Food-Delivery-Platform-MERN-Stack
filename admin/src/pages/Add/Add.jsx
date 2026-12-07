import React, { useEffect, useState } from 'react'
import './Add.css'
import { assets } from '../../assets/assets'
import axios from 'axios'
import { API_URL } from '../../config'
import { useAuth } from '../../context/AuthContext'

const Add = () => {
  const url = API_URL
  const { token } = useAuth()

  const [image, setImage] = useState(null)
  const [categories, setCategories] = useState(['Salad'])
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "Salad"
  })

  useEffect(() => {
    axios.get(`${url}/api/categories`)
      .then(res => {
        const items = res.data.data || []
        if (items.length > 0) setCategories(items.map(c => c.name))
      })
      .catch(() => {})
  }, [url])

  useEffect(() => {
    if (categories.length > 0 && !categories.includes(data.category)) {
      setData(prev => ({ ...prev, category: categories[0] }))
    }
  }, [categories])

  const onChangeHandler = (e) => {
    const { name, value } = e.target
    setData(prev => ({ ...prev, [name]: value }))
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()

    if (!image) {
      alert("Please upload an image")
      return
    }

    const formData = new FormData()
    formData.append("name", data.name)
    formData.append("description", data.description)
    formData.append("price", Number(data.price))
    formData.append("category", data.category)
    formData.append("image", image) // ✅ single File object

    try {
      const response = await axios.post(
        `${url}/api/food/add`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.data.success) {
        setData({
          name: "",
          description: "",
          price: "",
          category: categories[0] || "Salad"
        })
        setImage(null)
        alert("Food Added Successfully")
      } else {
        alert(response.data.message || "Something went wrong")
      }
    } catch (error) {
      console.error(error)
      alert("Backend error. Check if server is running.")
    }
  }

  return (
    <div className="add">
      <form className="flex-col" onSubmit={onSubmitHandler}>

        {/* IMAGE UPLOAD */}
        <div className="add-img-upload flex-col">
          <p>Upload Image</p>
          <label htmlFor="image">
            <img
              src={image ? URL.createObjectURL(image) : assets.upload_area}
              alt="upload"
            />
          </label>
          <input
            type="file"
            id="image"
            hidden
            required
            onChange={(e) => setImage(e.target.files[0])}
          />
        </div>

        {/* PRODUCT NAME */}
        <div className="add-product-name flex-col">
          <p>Product name</p>
          <input
            type="text"
            name="name"
            placeholder="Type here"
            value={data.name}
            onChange={onChangeHandler}
            required
          />
        </div>

        {/* DESCRIPTION */}
        <div className="add-product-description flex-col">
          <p>Product description</p>
          <textarea
            name="description"
            rows="6"
            placeholder="Write content here"
            value={data.description}
            onChange={onChangeHandler}
            required
          />
        </div>

        {/* CATEGORY & PRICE */}
        <div className="add-category-price">
          <div className="add-category flex-col">
            <p>Product category</p>
            <select name="category" value={data.category} onChange={onChangeHandler}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="add-price flex-col">
            <p>Product price</p>
            <input
              type="number"
              name="price"
              placeholder="Price in Birr, e.g. 120"
              value={data.price}
              onChange={onChangeHandler}
              required
            />
          </div>
        </div>

        <button type="submit" className="add-btn">ADD</button>
      </form>
    </div>
  )
}

export default Add