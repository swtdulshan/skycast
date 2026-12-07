import { fetchCoordinates, fetchWeatherData } from "./api.js";
import { getWeatherInfo, formatTemperature, formatDayName } from "./utils.js";
// Application State
let currentUnit = "celsius";
let currentTheme = loadSavedTheme();
let currentLocation = null;
let savedCities = loadSavedCities();
// DOM Elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const unitToggleBtn = document.getElementById("unit-toggle-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const saveCityBtn = document.getElementById("save-city-btn");
const loadingIndicator = document.getElementById("loading-indicator");
const errorMessageBox = document.getElementById("error-message");
const currentSection = document.getElementById("current-weather-section");
const forecastSection = document.getElementById("forecast-section");
const currentHeading = document.getElementById("current-heading");
const currentDate = document.getElementById("current-date");
const weatherIcon = document.getElementById("weather-icon");
const currentTemp = document.getElementById("current-temp");
const weatherDesc = document.getElementById("weather-desc");
const feelsLikeEl = document.getElementById("feels-like");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");
const forecastGrid = document.getElementById("forecast-grid");
const savedCitiesList = document.getElementById("saved-cities-list");
// Initialize Application
function init() {
    applyTheme(currentTheme);
    renderSavedCities();
    loadWeatherForCity("Colombo");
}
// Theme Management
function loadSavedTheme() {
    const saved = localStorage.getItem("skycast_theme");
    return saved === "dark" ? "dark" : "light";
}
function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggleBtn.textContent = "☀️ Light";
    }
    else {
        document.body.classList.remove("dark-mode");
        themeToggleBtn.textContent = "🌙 Dark";
    }
    localStorage.setItem("skycast_theme", theme);
}
// Show/Hide UI States
function showLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove("hidden");
        errorMessageBox.classList.add("hidden");
    }
    else {
        loadingIndicator.classList.add("hidden");
    }
}
function showError(message) {
    errorMessageBox.textContent = `⚠️ ${message}`;
    errorMessageBox.classList.remove("hidden");
    currentSection.classList.add("hidden");
    forecastSection.classList.add("hidden");
}
// Core Workflow: Fetch and Render Weather
async function loadWeatherForCity(cityName) {
    if (!cityName.trim()) {
        showError("Please enter a valid city name.");
        return;
    }
    showLoading(true);
    try {
        const location = await fetchCoordinates(cityName);
        currentLocation = location;
        const weatherData = await fetchWeatherData(location.latitude, location.longitude, currentUnit);
        renderWeather(location, weatherData);
    }
    catch (error) {
        if (error instanceof Error) {
            showError(error.message);
        }
        else {
            showError("An unexpected network error occurred.");
        }
    }
    finally {
        showLoading(false);
    }
}
// Render Current & 7-Day Forecast
function renderWeather(location, data) {
    errorMessageBox.classList.add("hidden");
    currentSection.classList.remove("hidden");
    forecastSection.classList.remove("hidden");
    // 1. Update Current Weather
    const { current, daily } = data;
    const info = getWeatherInfo(current.weather_code);
    const speedUnit = currentUnit === "celsius" ? "km/h" : "mph";
    currentHeading.textContent = `${location.name}, ${location.country}`;
    currentDate.textContent = `Updated: ${new Date(current.time).toLocaleString()}`;
    weatherIcon.textContent = info.icon;
    currentTemp.textContent = formatTemperature(current.temperature_2m, currentUnit);
    weatherDesc.textContent = info.description;
    feelsLikeEl.textContent = formatTemperature(current.apparent_temperature, currentUnit);
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${current.wind_speed_10m} ${speedUnit}`;
    updateSaveButtonState();
    // 2. Update 7-Day Forecast using a loop
    forecastGrid.innerHTML = "";
    for (let i = 0; i < daily.time.length; i++) {
        const dayInfo = getWeatherInfo(daily.weather_code[i]);
        const card = document.createElement("article");
        card.className = "forecast-card";
        card.innerHTML = `
      <span class="forecast-day">${i === 0 ? "Today" : formatDayName(daily.time[i])}</span>
      <span class="forecast-icon" role="img" aria-label="${dayInfo.description}">${dayInfo.icon}</span>
      <span class="subtitle">${dayInfo.description}</span>
      <div class="forecast-temps">
        <span class="temp-max">${formatTemperature(daily.temperature_2m_max[i], currentUnit)}</span> /
        <span class="temp-min">${formatTemperature(daily.temperature_2m_min[i], currentUnit)}</span>
      </div>
    `;
        forecastGrid.appendChild(card);
    }
}
// LocalStorage: Saved Cities Management
function loadSavedCities() {
    const raw = localStorage.getItem("skycast_saved_cities");
    return raw ? JSON.parse(raw) : [];
}
function persistSavedCities() {
    localStorage.setItem("skycast_saved_cities", JSON.stringify(savedCities));
}
function updateSaveButtonState() {
    if (!currentLocation)
        return;
    const isSaved = savedCities.some((city) => city.id === currentLocation.id);
    saveCityBtn.textContent = isSaved ? "★ Saved" : "☆ Save City";
}
function renderSavedCities() {
    savedCitiesList.innerHTML = "";
    if (savedCities.length === 0) {
        savedCitiesList.innerHTML = `<p class="empty-msg">No saved cities yet. Search and save your favorite locations!</p>`;
        return;
    }
    savedCities.forEach((city) => {
        const chip = document.createElement("div");
        chip.className = "saved-chip";
        const selectBtn = document.createElement("button");
        selectBtn.textContent = `${city.name}, ${city.country}`;
        selectBtn.addEventListener("click", () => loadWeatherForCity(city.name));
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "✕";
        removeBtn.setAttribute("aria-label", `Remove ${city.name}`);
        removeBtn.addEventListener("click", () => {
            savedCities = savedCities.filter((c) => c.id !== city.id);
            persistSavedCities();
            renderSavedCities();
            updateSaveButtonState();
        });
        chip.appendChild(selectBtn);
        chip.appendChild(removeBtn);
        savedCitiesList.appendChild(chip);
    });
}
// Event Listeners
searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = cityInput.value;
    loadWeatherForCity(query);
    cityInput.value = "";
});
unitToggleBtn.addEventListener("click", async () => {
    currentUnit = currentUnit === "celsius" ? "fahrenheit" : "celsius";
    if (currentLocation) {
        showLoading(true);
        try {
            const data = await fetchWeatherData(currentLocation.latitude, currentLocation.longitude, currentUnit);
            renderWeather(currentLocation, data);
        }
        catch {
            showError("Failed to update temperature units.");
        }
        finally {
            showLoading(false);
        }
    }
});
themeToggleBtn.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";
    applyTheme(currentTheme);
});
saveCityBtn.addEventListener("click", () => {
    if (!currentLocation)
        return;
    const exists = savedCities.some((city) => city.id === currentLocation.id);
    if (!exists) {
        savedCities.push(currentLocation);
        persistSavedCities();
        renderSavedCities();
        updateSaveButtonState();
    }
});
// Start App
init();
