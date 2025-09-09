import "./style.css";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const weatherInfo = document.getElementById("weather-info");
const forecastContainer = document.getElementById("forecast");
const unitToggle = document.getElementById("unit-toggle");

let weatherData = null;
let currentUnit = "C";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    return;
  }

  weatherInfo.textContent = "Loading…";
  forecastContainer.innerHTML = "";

  try {
    const res = await fetch(
      `https://weather.visualcrossing.com/VisualCrossingWebServices` +
        `/rest/services/timeline/${encodeURIComponent(city)}` +
        `?unitGroup=metric&key=${import.meta.env.VITE_API_KEY}`
    );
    if (!res.ok) {
      throw new Error("City not found");
    }

    const data = await res.json();

    // Store parsed data
    weatherData = {
      cityName: data.resolvedAddress,
      current: data.currentConditions,
      days: data.days,
    };

    renderWeather();
  } catch (err) {
    weatherInfo.textContent = err.message;
  }
});

unitToggle.addEventListener("change", () => {
  currentUnit = unitToggle.checked ? "F" : "C";
  if (weatherData) {
    renderWeather();
  }
});

function renderWeather() {
  const { cityName, current, days } = weatherData;

  // Convert metrics if needed
  let temp = current.temp;
  let feels = current.feelslike;
  let wind = current.windspeed;
  let tempUnit = "°C";
  let speedUnit = "km/h";

  if (currentUnit === "F") {
    temp = ((temp * 9) / 5 + 32).toFixed(1);
    feels = ((feels * 9) / 5 + 32).toFixed(1);
    wind = (wind / 1.609).toFixed(1);
    tempUnit = "°F";
    speedUnit = "mph";
  }

  // Render current weather
  weatherInfo.innerHTML = `
    <h2>Weather in ${cityName}</h2>
    <p>Temperature: ${temp}${tempUnit}</p>
    <p>Feels like: ${feels}${tempUnit}</p>
    <p>Condition: ${current.conditions}</p>
    <p>Humidity: ${Math.round(current.humidity * 100) / 100}%</p>
    <p>Wind speed: ${wind} ${speedUnit}</p>
  `;

  renderForecast(days);
}

function renderForecast(days) {
  const upcomingDays = days.slice(0, 6);

  forecastContainer.innerHTML = upcomingDays
    .map((day) => {
      // Format date (e.g., “Mon, 09 Sep”)
      const date = new Date(day.datetime).toLocaleDateString(undefined, {
        weekday: "short",
        day: "2-digit",
        month: "short",
      });

      // Temperatures
      let high = day.tempmax;
      let low = day.tempmin;
      let unit = currentUnit === "C" ? "°C" : "°F";

      if (currentUnit === "F") {
        high = ((high * 9) / 5 + 32).toFixed(1);
        low = ((low * 9) / 5 + 32).toFixed(1);
      }

      return `
      <div class="forecast-card">
        <h3>${date}</h3>
        <p>${day.conditions}</p>
        <p>High: ${high}${unit}</p>
        <p>Low: ${low}${unit}</p>
      </div>
    `;
    })
    .join("");
}
