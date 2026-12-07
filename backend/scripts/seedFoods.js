import "dotenv/config";
import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";

await mongoose.connect(process.env.MONGODB_URI);

const foods = [
  { name: "Greek salad",        category: "Salad",     price: 120, image: "food_1.png",  description: "Fresh Greek salad with tomatoes, cucumbers, olives and feta cheese." },
  { name: "Veg salad",          category: "Salad",     price: 180, image: "food_2.png",  description: "Colorful vegetable salad with seasonal greens and house dressing." },
  { name: "Clover Salad",       category: "Salad",     price: 160, image: "food_3.png",  description: "Light and refreshing clover salad with herbs." },
  { name: "Chicken Salad",      category: "Salad",     price: 240, image: "food_4.png",  description: "Grilled chicken salad with crisp romaine and honey mustard dressing." },
  { name: "Lasagna Rolls",      category: "Rolls",     price: 140, image: "food_5.png",  description: "Oven-baked lasagna rolls stuffed with ricotta and meat sauce." },
  { name: "Peri Peri Rolls",    category: "Rolls",     price: 120, image: "food_6.png",  description: "Spicy peri peri rolls with flame-grilled chicken filling." },
  { name: "Chicken Rolls",      category: "Rolls",     price: 200, image: "food_7.png",  description: "Soft rolls filled with seasoned chicken, veggies and sauces." },
  { name: "Veg Rolls",          category: "Rolls",     price: 150, image: "food_8.png",  description: "Crispy vegetable rolls with mixed veggies and dipping sauce." },
  { name: "Ripple Ice Cream",   category: "Deserts",   price: 140, image: "food_9.png",  description: "Creamy ripple ice cream with swirls of caramel and chocolate." },
  { name: "Fruit Ice Cream",    category: "Deserts",   price: 220, image: "food_10.png", description: "Seasonal fruit ice cream made with fresh tropical fruits." },
  { name: "Jar Ice Cream",      category: "Deserts",   price: 100, image: "food_11.png", description: "Individual jar ice cream with layered flavors and toppings." },
  { name: "Vanilla Ice Cream",  category: "Deserts",   price: 120, image: "food_12.png", description: "Classic smooth vanilla ice cream made with real vanilla bean." },
  { name: "Chicken Sandwich",   category: "Sandwich",  price: 120, image: "food_13.png", description: "Grilled chicken sandwich with lettuce, tomato and special sauce." },
  { name: "Vegan Sandwich",     category: "Sandwich",  price: 180, image: "food_14.png", description: "Hearty vegan sandwich with avocado, roasted peppers and hummus." },
  { name: "Grilled Sandwich",   category: "Sandwich",  price: 160, image: "food_15.png", description: "Golden-grilled cheese sandwich with fresh tomatoes and herbs." },
  { name: "Bread Sandwich",     category: "Sandwich",  price: 240, image: "food_16.png", description: "Classic bread sandwich with choice of filling and condiments." },
  { name: "Cup Cake",           category: "Cake",      price: 140, image: "food_17.png", description: "Freshly baked cupcakes topped with creamy frosting." },
  { name: "Vegan Cake",         category: "Cake",      price: 120, image: "food_18.png", description: "Moist and delicious vegan cake with dairy-free frosting." },
  { name: "Butterscotch Cake",  category: "Cake",      price: 200, image: "food_19.png", description: "Rich butterscotch cake layered with caramel buttercream." },
  { name: "Sliced Cake",        category: "Cake",      price: 150, image: "food_20.png", description: "Single slice of our signature layer cake of the day." },
  { name: "Garlic Mushroom",    category: "Pure Veg",  price: 140, image: "food_21.png", description: "Sautéed garlic mushrooms with herbs and a drizzle of olive oil." },
  { name: "Fried Cauliflower",  category: "Pure Veg",  price: 220, image: "food_22.png", description: "Crispy fried cauliflower bites with spiced yogurt dip." },
  { name: "Mix Veg Pulao",      category: "Pure Veg",  price: 100, image: "food_23.png", description: "Fragrant basmati rice cooked with seasonal mixed vegetables." },
  { name: "Rice Zucchini",      category: "Pure Veg",  price: 120, image: "food_24.png", description: "Stir-fried rice with zucchini, peppers and soy-ginger sauce." },
  { name: "Cheese Pasta",       category: "Pasta",     price: 120, image: "food_25.png", description: "Al dente pasta tossed in a velvety four-cheese sauce." },
  { name: "Tomato Pasta",       category: "Pasta",     price: 180, image: "food_26.png", description: "Classic penne in slow-cooked fresh tomato and basil sauce." },
  { name: "Creamy Pasta",       category: "Pasta",     price: 160, image: "food_27.png", description: "Fettuccine in a rich parmesan cream sauce with garlic." },
  { name: "Chicken Pasta",      category: "Pasta",     price: 240, image: "food_28.png", description: "Grilled chicken strips with penne in arrabiata sauce." },
  { name: "Butter Noodles",     category: "Noodles",   price: 140, image: "food_29.png", description: "Silky noodles tossed in butter, garlic and fresh herbs." },
  { name: "Veg Noodles",        category: "Noodles",   price: 120, image: "food_30.png", description: "Stir-fried vegetable noodles with soy and sesame dressing." },
  { name: "Somen Noodles",      category: "Noodles",   price: 200, image: "food_31.png", description: "Thin Japanese somen noodles in a light dashi broth." },
  { name: "Cooked Noodles",     category: "Noodles",   price: 150, image: "food_32.png", description: "Wok-tossed noodles with eggs, vegetables and savory sauce." },
];

// Only insert items that don't already exist (by image filename as a unique key)
let inserted = 0;
for (const food of foods) {
  const exists = await foodModel.findOne({ image: food.image });
  if (!exists) {
    await foodModel.create({ ...food, available: true });
    inserted++;
    process.stdout.write(`  + ${food.name}\n`);
  } else {
    process.stdout.write(`  ~ ${food.name} (already exists, skipped)\n`);
  }
}

console.log(`\nDone. Inserted ${inserted} new items.`);
await mongoose.disconnect();
