export async function initWeather() {
  const weatherEl = document.getElementById("prague-weather");
  const weatherDescriptions = {
    0: "☀️ Ясно",
    1: "🌤 Преимущественно ясно",
    2: "⛅ Переменная облачность",
    3: "☁️ Пасмурно",
    45: "🌫 Туман",
    48: "🌫 Изморозь",
    51: "🌦 Морось",
    61: "🌧 Небольшой дождь",
    63: "🌧 Дождь",
    71: "❄️ Небольшой снег",
    73: "❄️ Снегопад",
    75: "❄️ Сильный снег",
    85: "🌨 Снежные заряды"
  };

  try {
    const apiUrl = "https://open-meteo.com";
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error("Weather error");
    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const code = data.current.weather_code;
    const desc = weatherDescriptions[code] || "🌡 Облачно";
    const sign = temp > 0 ? "+" + temp : String(temp);
    weatherEl.textContent = sign + "°C, " + desc;
  } catch (e) {
    weatherEl.textContent = "Нет соединения";
  }
}