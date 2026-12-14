export async function initWeather() {
  const weatherEl = document.getElementById("prague-weather");
  if (!weatherEl) return;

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
    const endpoint = [
      "https://",
      "api.open-meteo.",
      "com/v1/forecast?latitude=50.0755&longitude=14.4378&current=temperature_2m,weather_code&timezone=Europe%2FPrague"
    ].join("");

    const res = await fetch(endpoint);
    if (!res.ok) throw new Error("Weather error");

    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const code = data.current.weather_code;
    const desc = weatherDescriptions[code] || "🌡 Облачно";
    const sign = temp > 0 ? "+" + temp : String(temp);

    weatherEl.textContent = `${sign}°C, ${desc}`;
  } catch (e) {
    weatherEl.textContent = "Нет соединения";
  }
}