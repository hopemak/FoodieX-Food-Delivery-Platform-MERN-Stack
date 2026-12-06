import React, { useState } from "react";
import "./home.css";
import Header from "../../components/Header/Header";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import Menu from "../../pages/menu/menu";
import AppDownload from "../../components/AppDowload/AppDownload";
import WhyUs from "../../components/WhyUs/WhyUs";
import Testimonials from "../../components/Testimonials/Testimonials";
import SpecialOffer from "../../components/SpecialOffer/SpecialOffer";
import FeaturedItems from "../../components/FeaturedItems/FeaturedItems";
import usePageTitle from "../../hooks/usePageTitle";

const Home = () => {
  const [category, setCategory] = useState("All");
  usePageTitle("Home — Fresh Coffee & Food Delivery");

  return (
    <div className="home-page">

      <Header />

      <SpecialOffer />

      <FeaturedItems />

      <div id='explore-menu'>
        <Menu category={category} setCategory={setCategory} />
      </div>

      <FoodDisplay category={category} />

      <Testimonials />

      <WhyUs />

      <AppDownload />

    </div>
  );
};

export default Home;
