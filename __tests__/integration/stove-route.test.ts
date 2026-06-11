import { GET, POST } from "@/app/api/stove-status/route";
import { resetStoveStatus } from "@/lib/stove";

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/stove-status", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

describe("/api/stove-status", () => {
  beforeEach(() => {
    resetStoveStatus();
  });

  it("starts unknown", async () => {
    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.state).toBe("unknown");
  });

  it("accepts a sensor report and reflects it", async () => {
    const postResponse = await POST(makeRequest({ state: "on" }));
    const postPayload = await postResponse.json();

    expect(postResponse.status).toBe(200);
    expect(postPayload.state).toBe("on");

    const getResponse = await GET();
    const getPayload = await getResponse.json();

    expect(getPayload.state).toBe("on");
    expect(getPayload.updatedAt).not.toBeNull();
  });

  it("rejects unrecognized states", async () => {
    const response = await POST(makeRequest({ state: "maybe" }));
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload.error).toBe("State must be one of: on, off, unknown.");
  });
});
