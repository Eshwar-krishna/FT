const resultDiv = document.getElementById("weatherResult");

// 🌤️ DISPLAY WEATHER
function displayWeather(data) {
  const temp = Math.round(data.main.temp);
  const feelsLike = Math.round(data.main.feels_like);
  const humidity = Math.round(data.main.humidity);
  const wind = Math.round(data.wind.speed);

  // 👉 call background update
  updateBackground(data);

  resultDiv.innerHTML = `
    <div class="weather-card">
      
      <h2 class="city">${data.name}</h2>

      <div class="main-weather">
        <img class="weather-icon" 
          src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png">
          
        
        <div class="temp">${temp}° F</div>
      </div>
      <div class="right">
 <div>Rise🌅 ${new Date((data.sys.sunrise + data.timezone) * 1000).toLocaleTimeString("en-US", {hour:"2-digit", minute:"2-digit", hour12:true, timeZone:"UTC"})}</div>
 <div>Set🌇 ${new Date((data.sys.sunset + data.timezone) * 1000).toLocaleTimeString("en-US", {hour:"2-digit", minute:"2-digit", hour12:true, timeZone:"UTC"})}</div>
</div>

      <p class="desc">${data.weather[0].description}</p>
      

      <div class="divider"></div>

      <div class="details">
        <div class="detail">
          <span>Feels Like🤒</span>
          <p> ${feelsLike}°F</p>
        </div>

        <div class="detail">
          <span>Humidity💧</span>
          <p>${humidity}%</p>
        </div>

        <div class="detail">
          <span>Wind🌬️</span>
          <p>${wind} mph</p>
        </div>
      </div>

    </div>
  `;
}

// ❌ ERROR DISPLAY
function displayError(msg) {
  resultDiv.innerHTML = `<p style="color:red">${msg}</p>`;
}

// 🌅 BACKGROUND CONTROL
function updateBackground(data) {
  const sun = document.getElementById("sun");
  const moon = document.getElementById("moon");
  const gradient = document.querySelector(".gradient");
  const clouds = document.querySelectorAll(".cloud-layer");

  const weather = data.weather[0].main.toLowerCase();

  // ✅ FIXED TIMEZONE
  const now = data.dt;

  const sunrise = data.sys.sunrise;
  const sunset = data.sys.sunset;

  // 🌅 DAY / NIGHT
  if (now > sunrise && now < sunset) {
    gradient.style.background =
      "linear-gradient(to bottom, #4facfe, #00c6ff, #bdefff)";

    if (sun) sun.style.display = "block";
    if (moon) moon.style.display = "none";

    
  } else {
    gradient.style.background =
      "linear-gradient(to bottom, #0f2027, #203a43, #2c5364)";

    if (sun) sun.style.display = "none";
    if (moon) moon.style.display = "block";

    
  }

  // ☁️ CLOUD CONTROL (FIXED)
  clouds.forEach(cloud => {
    cloud.style.display = weather.includes("cloud") ? "block" : "none";
  });
}

// 🌞 SUN MOVEMENT
function moveSun(now, sunrise, sunset) {
  const sun = document.getElementById("sun");
  if (!sun) return;

  const progress = (now - sunrise) / (sunset - sunrise);

  const x = progress * window.innerWidth;
  const y = Math.sin(progress * Math.PI) * 200;

  sun.style.left = x + "px";
  sun.style.top = 200 - y + "px";
}

// 🌙 MOON MOVEMENT
function moveMoon(now, sunset, sunrise) {
  const moon = document.getElementById("moon");
  if (!moon) return;

  let progress;

  if (now > sunset) {
    progress = (now - sunset) / (86400 - sunset + sunrise);
  } else {
    progress = (now + 86400 - sunset) / (86400 - sunset + sunrise);
  }

  const x = progress * window.innerWidth;
  const y = Math.sin(progress * Math.PI) * 200;

  moon.style.left = x + "px";
  moon.style.top = 200 - y + "px";
}

function displayHourly(forecast) {
  const hourlyContainer = document.getElementById("hourlyContainer");

  if (!forecast || !forecast.list) {
    hourlyContainer.innerHTML = "<p>No hourly data</p>";
    return;
  }

  // ✅ Ensure max 20 items safely
  const hours = forecast.list.slice(0, Math.min(20, forecast.list.length));

  const hourlyHTML = hours.map(item => {
    const time = new Date((item.dt + forecast.city.timezone) * 1000)
      .toLocaleTimeString("en-US", {
        hour: "2-digit",
        hour12: true,
        timeZone: "UTC"
      });

    return `
      <div class="hour-card">
        <p class="hour-time">${time}</p>

        <img class="hour-icon"
          src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">

        <p class="hour-temp">${Math.round(item.main.temp)}°</p>
      </div>
    `;
  }).join("");

  hourlyContainer.innerHTML = hourlyHTML;
}


function displayDaily(forecast) {
  const container = document.getElementById("dailyContainer");

  const dailyMap = {};

  forecast.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyMap[date]) {
      dailyMap[date] = {
        temps: [],
        icon: item.weather[0].icon
      };
    }

    dailyMap[date].temps.push(item.main.temp);
  });

  const days = Object.keys(dailyMap).slice(0, 5);

  // 🌡️ GLOBAL MIN/MAX
  let globalMin = Infinity;
  let globalMax = -Infinity;

  days.forEach(date => {
    const temps = dailyMap[date].temps;
    globalMin = Math.min(globalMin, ...temps);
    globalMax = Math.max(globalMax, ...temps);
  });

  container.innerHTML = `
    <div class="glass-card daily">
      <h3>5-Day Forecast</h3>

      ${days.map(date => {
        const temps = dailyMap[date].temps;

        const min = Math.min(...temps);
        const max = Math.max(...temps);

        const left = ((min - globalMin) / (globalMax - globalMin)) * 100;
        const width = ((max - min) / (globalMax - globalMin)) * 100;

        const dayName = new Date(date).toLocaleDateString("en-US", {
          weekday: "short"
        });

        return `
          <div class="day" onclick="showDayHourly('${date}')">

            <p class="day-name">${dayName}</p>

            <img src="https://openweathermap.org/img/wn/${dailyMap[date].icon}.png">

            <p class="temp-min">${Math.round(min)}°</p>

            <div class="temp-bar">
              <div class="temp-range" 
                style="left:${left}%; width:${width}%;">
              </div>
            </div>

            <p class="temp-max">${Math.round(max)}°</p>

          </div>
        `;
      }).join("")}

    </div>
  `;
}

function showDayHourly(selectedDate) {
  if (!window.fullForecast) return;

  // ✅ filter only selected day data
  const filteredList = window.fullForecast.list.filter(item => {
    return item.dt_txt.split(" ")[0] === selectedDate;
  });

  // ✅ create new forecast object (same structure)
  const filteredForecast = {
    ...window.fullForecast,
    list: filteredList
  };

  // ✅ reuse SAME UI
  displayHourly(filteredForecast);
}