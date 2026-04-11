import React from 'react';
import './Header.css';
// 1. Import the image (adjust the path to where your image actually is)
import header_img from '../../assets/header_img.png'; 

const Header = () => {
  return (
    // 2. Apply it as an inline style
    <div className='header' style={{ backgroundImage: `url(${header_img})` }}>
      <div className="header-contents">
        <h2>Order your favourite food here</h2>
        <p>Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients and culinary expertise.</p>
        <button>View Menu</button>
      </div>
    </div>
  );
};

export default Header;