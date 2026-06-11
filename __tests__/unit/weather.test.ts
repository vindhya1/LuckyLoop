import { getWeatherForLocation } from "@/lib/weather";

const mockedFetch = jest.fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>();

describe("getWeatherForLocation", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    global.fetch = mockedFetch as typeof fetch;
  });

  it("uses supplied coordinates directly instead of geocoding", async () => {
    mockedFetch.mockResolvedValueOnce(
      Response.json({
        current: {
          temperature_2m: 67,
          apparent_temperature: 64,
          precipitation_probability: 35,
          wind_speed_10m: 12,
          weather_code: 2,
          is_day: 1
        }
      })
    );

    const weather = await getWeatherForLocation("Detected place", {
      latitude: 38.88,
      longitude: -77.1
    });

    expect(mockedFetch).toHaveBeenCalledTimes(1);
    expect(String(mockedFetch.mock.calls[0][0])).toContain("latitude=38.88");
    expect(weather).toMatchObject({
      locationName: "Detected place",
      apparentTemperatureF: 64,
      precipitationProbability: 35,
      isDay: true
    });
  });

  it("geocodes a manual location before fetching the forecast", async () => {
    mockedFetch
      .mockResolvedValueOnce(
        Response.json({
          results: [
            {
              name: "Boston",
              admin1: "Massachusetts",
              country: "United States",
              latitude: 42.36,
              longitude: -71.06
            }
          ]
        })
      )
      .mockResolvedValueOnce(
        Response.json({
          current: {
            temperature_2m: 44,
            apparent_temperature: 39,
            precipitation_probability: 5,
            wind_speed_10m: 19,
            weather_code: 3,
            is_day: 0
          }
        })
      );

    const weather = await getWeatherForLocation("Boston");

    expect(mockedFetch).toHaveBeenCalledTimes(2);
    expect(String(mockedFetch.mock.calls[0][0])).toContain("geocoding-api.open-meteo.com");
    expect(weather.locationName).toBe("Boston, Massachusetts, United States");
    expect(weather.isDay).toBe(false);
  });

  it("summarizes humidity and upcoming rain from the hourly forecast", async () => {
    mockedFetch.mockResolvedValueOnce(
      Response.json({
        current: {
          time: "2026-06-11T10:00",
          temperature_2m: 70,
          apparent_temperature: 71,
          precipitation_probability: 5,
          relative_humidity_2m: 64,
          wind_speed_10m: 6,
          weather_code: 1,
          is_day: 1
        },
        hourly: {
          time: ["2026-06-11T09:00", "2026-06-11T10:00", "2026-06-11T14:00", "2026-06-11T15:00"],
          precipitation_probability: [90, 5, 30, 80]
        }
      })
    );

    const weather = await getWeatherForLocation("Detected place", {
      latitude: 38.88,
      longitude: -77.1
    });

    expect(String(mockedFetch.mock.calls[0][0])).toContain("relative_humidity_2m");
    expect(weather.humidityPercent).toBe(64);
    expect(weather.rainOutlook).toEqual({
      maxProbability: 80,
      expectedAt: "2026-06-11T15:00"
    });
  });
});
