import { initTimer } from "./timer.js";
import { initWeather } from "./weather.js";
import { initSnow } from "./snow.js";
import { initWishlist } from "./wishlist.js";
import { initPlayer } from "./player.js";

document.addEventListener("DOMContentLoaded", () => {
  initTimer();
  initWeather();
  initSnow();
  initWishlist();
  initPlayer();
});