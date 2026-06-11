import { buildAttireRecommendation } from "@/lib/attire";
import type { WeatherSnapshot } from "@/types/recommendation";

function makeWeather(overrides: Partial<WeatherSnapshot> = {}): WeatherSnapshot {
  return {
    locationName: "Arlington, Virginia",
    temperatureF: 50,
    apparentTemperatureF: 50,
    precipitationProbability: 10,
    windSpeedMph: 5,
    weatherCode: 1,
    isDay: true,
    ...overrides
  };
}

describe("buildAttireRecommendation", () => {
  it("recommends insulated layers for cold weather", () => {
    const result = buildAttireRecommendation(makeWeather({ apparentTemperatureF: 28 }));

    expect(result.headline).toBe("Bundle up before heading out");
    expect(result.layers).toEqual(["insulated jacket", "warm base layer", "long pants"]);
    expect(result.message).toContain("28F feels-like in Arlington, Virginia");
  });

  it("adds rain and wind accessories when conditions require them", () => {
    const result = buildAttireRecommendation(
      makeWeather({
        apparentTemperatureF: 58,
        precipitationProbability: 70,
        windSpeedMph: 22,
        isDay: false
      })
    );

    expect(result.layers).toContain("light jacket or hoodie");
    expect(result.accessories).toEqual(["umbrella", "water-resistant shoes", "windbreaker", "reflective detail for visibility"]);
    expect(result.caution).toBe("Rain is likely, so avoid delicate fabrics.");
  });
});
