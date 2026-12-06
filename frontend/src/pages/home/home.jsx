import React, { useState } from "react"; 
import "./home.css";
import Header from "../../components/Header/Header"; 
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import Menu from "../../pages/menu/menu"
// --- ADDED THE NEW IMPORT HERE ---
import AppDownload from "../../components/AppDowload/AppDownload";

const Home = () => {
  const [category, setCategory] = useState("All");

  return (
    <div className="home-page">
      <Header /> 
      
      <div id='explore-menu'>
        <Menu category={category} setCategory={setCategory} />
      </div>

      <FoodDisplay category={category} />

      {/* --- REPLACED THE EMPTY DIV WITH THE ACTUAL COMPONENT --- */}
      <AppDownload />
      
    </div>
  );
};

export default Home;