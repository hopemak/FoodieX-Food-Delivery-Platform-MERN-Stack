import React, { useEffect, useState } from 'react'
import './List.css'
import axios from 'axios'
import { API_URL, formatBirr } from '../../config'
import { useAuth } from '../../context/AuthContext'

const List = () => {

  const url = API_URL
  const { token } = useAuth()
  const [list, setList] = useState([]);

  // Function to fetch all food items from the database
  const fetchList = async () => {
    try {
      const response = await axios.get(`${url}/api/food/list`);
      if (response.data.success) {
        setList(response.data.data);
      } else {
        alert("Error fetching food list");
      }
    } catch (error) {
      console.log("Error:", error);
    }
  }

  // Function to remove a food item
  const removeFood = async (foodId) => {
    try {
      const response = await axios.post(`${url}/api/food/remove`, { id: foodId }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchList(); // Refresh the list after deleting
      if (response.data.success) {
        alert(response.data.message);
      }
    } catch {
          alert("Error removing item");
        }
  }

  // Run fetchList when the page loads
  useEffect(() => {
    // Avoid calling async function directly in useEffect
    const fetchData = async () => {
      await fetchList();
    };
    fetchData();
  }, [])

  return (
    <div className='list add flex-col'>
      <p>All Foods List</p>
      <div className="list-table">
        <div className="list-table-format title">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b>Action</b>
        </div>
        {list.map((item, index) => {
          return (
            <div key={index} className='list-table-format'>
              <img src={`${url}/images/` + item.image} alt="" />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>{formatBirr(item.price)}</p>
              <p onClick={() => removeFood(item._id)} className='cursor'>X</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default List