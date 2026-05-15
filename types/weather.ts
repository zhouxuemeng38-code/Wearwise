export type WeatherCondition =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "windy"
  | "snowy";

export type WeatherInput = {
  city?: string;
  temperature: number;
  condition: WeatherCondition;
  note?: string;
};
