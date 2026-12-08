const cityInput = document.querySelector("#cityInput");
const searchButton = document.querySelector("#searchWeather");
const weatherResult = document.querySelector("#weatherResult");
const weatherError = document.querySelector("#weatherError");
const weatherIcon = document.querySelector("#weatherIcon");

const configUrl = "https://raw.githubusercontent.com/MERIESdatech/FloraDesk-meteo_data/refs/heads/main/db.json";
const weatherStorageKey = "floradesk-weather";
let weatherConfig = null;

export function startWeather() {
    searchButton.addEventListener("click", searchWeather);

    cityInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            searchWeather();
        }
    });

    restoreSavedWeather();
}

async function getWeatherConfig() {
    if (weatherConfig) {
        return weatherConfig;
    }

    const response = await fetch(configUrl);

    if (!response.ok) {
        throw new Error("Impossible de charger les configurations météo.");
    }

    weatherConfig = await response.json();
    return weatherConfig;
}

async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showError("Veuillez entrer une ville.");
        return;
    }

    weatherError.textContent = "Chargement...";
    weatherResult.hidden = true;
    searchButton.disabled = true;

    try {
        const config = await getWeatherConfig();
        const cityData = await findCity(city);
        const weatherData = await getCurrentWeather(cityData);
        const savedWeather = buildWeatherView(cityData, weatherData, config);
        showWeather(savedWeather);
        localStorage.setItem(weatherStorageKey, JSON.stringify(savedWeather));
        cityInput.value = cityData.name;
        weatherError.textContent = "";
    } catch (error) {
        showError(error.message);
    } finally {
        searchButton.disabled = false;
    }
}

async function findCity(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&format=json&countryCode=MA`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Erreur lors de la recherche de la ville.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("Ville introuvable au Maroc.");
    }

    return data.results[0];
}

async function getCurrentWeather(city) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation&timezone=auto`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Impossible de récupérer la météo.");
    }

    const data = await response.json();
    return data.current;
}

function buildWeatherView(city, current, config) {
    return {
        cityName: `${city.name}, ${city.country}`,
        description: config.weatherDescriptions[current.weather_code] || "État météo inconnu",
        icon: config.weatherIcons[current.weather_code] || "fa-cloud",
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        precipitation: current.precipitation
    };
}

function showWeather(weather) {
    weatherIcon.className = `fa-solid ${weather.icon}`;
    document.querySelector("#weatherCity").textContent = weather.cityName;
    document.querySelector("#weatherDescription").textContent = weather.description;
    document.querySelector("#temperature").textContent = weather.temperature;
    document.querySelector("#humidity").textContent = `${weather.humidity} %`;
    document.querySelector("#windSpeed").textContent = `${weather.windSpeed} km/h`;
    document.querySelector("#precipitation").textContent = `${weather.precipitation} mm`;

    weatherResult.hidden = false;
}

function restoreSavedWeather() {
    try {
        const savedWeather = localStorage.getItem(weatherStorageKey);

        if (!savedWeather) {
            return;
        }

        const weather = JSON.parse(savedWeather);

        if (
            weather &&
            typeof weather.cityName === "string" &&
            typeof weather.temperature !== "undefined"
        ) {
            showWeather(weather);
            cityInput.value = weather.cityName.split(",")[0];
        }
    } catch (error) {
        localStorage.removeItem(weatherStorageKey);
        console.error("Impossible de restaurer les données météo sauvegardées.", error);
    }
}

function showError(message) {
    weatherError.textContent = message;
    weatherResult.hidden = true;
}
