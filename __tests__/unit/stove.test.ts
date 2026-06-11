import { getStoveStatus, reportStoveState, resetStoveStatus } from "@/lib/stove";

describe("stove status", () => {
  beforeEach(() => {
    resetStoveStatus();
    jest.restoreAllMocks();
  });

  it("defaults to unknown with a check reminder", () => {
    const status = getStoveStatus();

    expect(status.state).toBe("unknown");
    expect(status.updatedAt).toBeNull();
    expect(status.reminder).toContain("check that the stove is off");
  });

  it("returns the reported state while the reading is fresh", () => {
    const status = reportStoveState("on");

    expect(status.state).toBe("on");
    expect(status.reminder).toContain("appears to be ON");
    expect(getStoveStatus().state).toBe("on");
  });

  it("treats stale readings as unknown", () => {
    const reportedAt = Date.now();
    reportStoveState("off");

    jest.spyOn(Date, "now").mockReturnValue(reportedAt + 16 * 60 * 1000);

    const status = getStoveStatus();

    expect(status.state).toBe("unknown");
    expect(status.reminder).toContain("check that the stove is off");
  });
});
