import { welcomeFeatures } from "@/lib/welcome-content";

describe("welcomeFeatures", () => {
  it("explains the core app capabilities", () => {
    const titles = welcomeFeatures.map((feature) => feature.title);

    expect(titles).toEqual([
      "Check in with your camera",
      "Use live weather",
      "Detect location automatically",
      "Get a browser notification"
    ]);
  });
});
