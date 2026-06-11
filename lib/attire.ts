import type { AttireRecommendation, WeatherSnapshot } from "@/types/recommendation";

const coldThresholdF = 45;
const coolThresholdF = 62;
const warmThresholdF = 78;

export function buildAttireRecommendation(weather: WeatherSnapshot): AttireRecommendation {
  const feelsLike = weather.apparentTemperatureF;
  const rainLikely = weather.precipitationProbability >= 45;
  const windy = weather.windSpeedMph >= 18;

  const layers: string[] = [];
  const accessories: string[] = [];

  if (feelsLike < coldThresholdF) {
    layers.push("insulated jacket", "warm base layer", "long pants");
  } else if (feelsLike < coolThresholdF) {
    layers.push("light jacket or hoodie", "comfortable long sleeve", "jeans or chinos");
  } else if (feelsLike < warmThresholdF) {
    layers.push("breathable shirt", "light pants or casual bottoms");
  } else {
    layers.push("short-sleeve breathable top", "lightweight bottoms");
  }

  if (rainLikely) {
    accessories.push("umbrella", "water-resistant shoes");
  }

  if (windy) {
    accessories.push("windbreaker");
  }

  if (!weather.isDay) {
    accessories.push("reflective detail for visibility");
  }

  if (accessories.length === 0) {
    accessories.push("regular shoes");
  }

  const headline =
    feelsLike < coldThresholdF
      ? "Bundle up before heading out"
      : feelsLike < coolThresholdF
        ? "Wear a light layer"
        : feelsLike < warmThresholdF
          ? "Keep it comfortable and breathable"
          : "Dress light for warm weather";

  const caution = rainLikely
    ? "Rain is likely, so avoid delicate fabrics."
    : windy
      ? "Wind may make it feel cooler than expected."
      : "No major weather concern detected.";

  const message = `${headline}: ${layers.join(", ")}. Add ${accessories.join(", ")}. ${Math.round(
    feelsLike
  )}F feels-like in ${weather.locationName}. ${caution}`;

  return {
    headline,
    layers,
    accessories,
    caution,
    message
  };
}
