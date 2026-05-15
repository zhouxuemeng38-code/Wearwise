import type { WeatherCondition, WeatherInput } from "@/types/weather";

export function describeWeather(weather: WeatherInput) {
  const conditionMap: Record<WeatherCondition, string> = {
    sunny: "晴朗",
    cloudy: "多云",
    rainy: "有雨",
    windy: "有风",
    snowy: "有雪"
  };

  return `${weather.temperature}°C，${conditionMap[weather.condition]}${
    weather.note ? `，${weather.note}` : ""
  }`;
}

export function getDefaultWeather(): WeatherInput {
  return {
    city: "",
    temperature: 22,
    condition: "cloudy",
    note: ""
  };
}
