// Maps Open-Meteo WMO Weather interpretation codes to descriptions and icons
export function getWeatherInfo(code) {
    if (code === 0)
        return { description: "Clear Sky", icon: "☀️" };
    if (code === 1 || code === 2 || code === 3) {
        return { description: "Partly Cloudy", icon: "⛅" };
    }
    if (code === 45 || code === 48) {
        return { description: "Foggy", icon: "🌫️" };
    }
    if (code >= 51 && code <= 57) {
        return { description: "Drizzle", icon: "🌦️" };
    }
    if (code >= 61 && code <= 67) {
        return { description: "Rain", icon: "🌧️" };
    }
    if (code >= 71 && code <= 77) {
        return { description: "Snowfall", icon: "❄️" };
    }
    if (code >= 80 && code <= 82) {
        return { description: "Rain Showers", icon: "🌧️" };
    }
    if (code >= 95 && code <= 99) {
        return { description: "Thunderstorm", icon: "⛈️" };
    }
    return { description: "Overcast", icon: "☁️" };
}
export function formatTemperature(temp, unit) {
    const symbol = unit === "celsius" ? "°C" : "°F";
    return `${Math.round(temp)}${symbol}`;
}
export function formatDayName(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
