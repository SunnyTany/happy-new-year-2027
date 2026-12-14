import { initFavicon } from "./favicon.js";
import { initBranches } from "./branches.js";
import { initGarland } from "./garland.js";
import { initTimer } from "./timer.js";
import { initWeather } from "./weather.js";
import { initSnow } from "./snow.js";
import { initWishlist } from "./wishlist.js";
import { initPlayer } from "./player.js";

document.addEventListener("DOMContentLoaded", () => {
  initFavicon();
  initBranches();
  initGarland();
  initTimer();
  initWeather();
  initSnow();
  initWishlist();
  initPlayer();
});