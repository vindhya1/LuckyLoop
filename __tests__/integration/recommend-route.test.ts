import { POST } from "@/app/api/recommend/route";

const mockedFetch = jest.fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>();

describe("POST /api/recommend", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    global.fetch = mockedFetch as typeof fetch;
  });

  it("returns a weather-based recommendation for valid coordinates", async () => {
    mockedFetch.mockResolvedValueOnce(
      Response.json({
        current: {
          temperature_2m: 80,
          apparent_temperature: 82,
          precipitation_probability: 60,
          wind_speed_10m: 8,
          weather_code: 61,
          is_day: 1
        }
      })
    );

    const response = await POST(
      new Request("http://localhost/api/recommend", {
        method: "POST",
        body: JSON.stringify({
          location: "Current location",
          coordinates: {
            latitude: 38.9,
            longitude: -77.04
          }
        })
      })
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.recommendation.headline).toBe("Dress light for warm weather");
    expect(payload.recommendation.accessories).toContain("umbrella");
    expect(payload.sms).toBeUndefined();
    expect(payload.stove.state).toBe("unknown");
    expect(payload.stove.reminder).toContain("check that the stove is off");
    expect(payload.notification).toEqual({
      sent: false,
      detail: "Browser notifications are not enabled."
    });
  });

  it("rejects requests missing both manual and automatic location", async () => {
    const response = await POST(
      new Request("http://localhost/api/recommend", {
        method: "POST",
        body: JSON.stringify({
          location: ""
        })
      })
    );
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.error).toBe("Location is required.");
  });
});
