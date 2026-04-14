const API_KEY = "bb17d8bd3b2ab2f9fe2b7d7f3cf8b894";

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

// CITY
async function fetchWeatherByCity(city) {
  const res = await fetch(`${BASE_URL}?q=${city}&appid=${API_KEY}&units=imperial`);
  const data = await res.json();

  if (data.cod !== 200) {
    throw new Error(data.message);
  }

  return data;
}

// LOCATION
async function fetchWeatherByCoords(lat, lon) {
  const res = await fetch(`${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=imperial`);
  const data = await res.json();

  if (data.cod !== 200) {
    throw new Error(data.message);
  }

  return data;
}

// FORECAST
async function fetchForecast(lat, lon) {
  const res = await fetch(`${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=imperial`);
  const data = await res.json();

  if (data.cod !== "200") {
    throw new Error("Forecast error");
  }

  return data;
}



