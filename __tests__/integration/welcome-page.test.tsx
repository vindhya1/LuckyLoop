import { renderToStaticMarkup } from "react-dom/server";
import WelcomePage from "@/app/welcome/page";

describe("WelcomePage", () => {
  it("renders the app summary and entry point", () => {
    const markup = renderToStaticMarkup(<WelcomePage />);

    expect(markup).toContain("Welcome to Attire Signal");
    expect(markup).toContain("Weather-aware outfit alerts.");
    expect(markup).toContain("Open attire tool");
  });
});
