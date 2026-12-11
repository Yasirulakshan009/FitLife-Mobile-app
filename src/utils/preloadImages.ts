
import { Asset } from "expo-asset";

const images = [
  require("../assets/images/actions/ai-meal-ideas.webp"),
  require("../assets/images/actions/body-avatar.webp"),
  require("../assets/images/actions/food-diary.webp"),
  require("../assets/images/actions/food-scanner.webp"),

  require("../assets/images/body-avatar-3d.webp"),

  require("../assets/images/meals/breakfast.webp"),
  require("../assets/images/meals/dinner.webp"),
  require("../assets/images/meals/lunch.webp"),
  require("../assets/images/meals/snack.webp"),

  require("../assets/images/meals/photos/breakfast.jpg"),
  require("../assets/images/meals/photos/dinner.jpg"),
  require("../assets/images/meals/photos/lunch.jpg"),
  require("../assets/images/meals/photos/snacks.jpg"),

  require("../assets/images/nutrition-tips/balanced-meal.webp"),
  require("../assets/images/nutrition-tips/fruits-vegetables.webp"),
  require("../assets/images/nutrition-tips/healthy-calories.webp"),
  require("../assets/images/nutrition-tips/protein.webp"),

  require("../assets/images/nutrition/daily-goal.webp"),
  require("../assets/images/nutrition/eaten.webp"),

  require("../assets/images/nutrition/protein.webp"),
  require("../assets/images/nutrition/carbs.webp"),
  require("../assets/images/nutrition/fat.webp"),
  require("../assets/images/nutrition/calories.webp"),

  require("../assets/images/welcome-bg.jpg"),

  require("../assets/images/food-scanner-ai.jpg"),

  require("../assets/images/scanner-tips/top-view.webp"),
  require("../assets/images/scanner-tips/good-lighting.webp"),
  require("../assets/images/scanner-tips/food-separation.webp"),
];

export async function preloadImages() {
  await Asset.loadAsync(images);
}
