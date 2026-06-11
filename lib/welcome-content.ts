import { Bell, Camera, CloudSun, LocateFixed } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface WelcomeFeature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const welcomeCopy = {
  title: "Weather-aware outfit alerts",
  description:
    "Attire Signal helps you decide what to wear by combining a camera check-in, your location, and live weather. It can recommend layers, rain gear, and wind protection directly in the app."
};

export const welcomeFeatures: WelcomeFeature[] = [
  {
    title: "Check in with your camera",
    description: "Capture a quick photo before asking for an outfit recommendation.",
    icon: Camera
  },
  {
    title: "Use live weather",
    description: "The app checks current temperature, wind, rain chance, and day or night conditions.",
    icon: CloudSun
  },
  {
    title: "Detect location automatically",
    description: "Weather is based on your exact coordinates, detected by the browser.",
    icon: LocateFixed
  },
  {
    title: "Get a browser notification",
    description: "Receive the recommendation as a free browser notification before you leave.",
    icon: Bell
  }
];
