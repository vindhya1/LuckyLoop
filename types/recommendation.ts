export interface RecommendRequest {
  location: string;
  coordinates?: GeoCoordinates;
  fcmToken?: string;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface RainOutlook {
  maxProbability: number;
  expectedAt: string | null;
}

export interface WeatherSnapshot {
  locationName: string;
  temperatureF: number;
  apparentTemperatureF: number;
  precipitationProbability: number;
  humidityPercent: number;
  rainOutlook: RainOutlook;
  windSpeedMph: number;
  weatherCode: number;
  isDay: boolean;
}

export interface AttireRecommendation {
  headline: string;
  layers: string[];
  accessories: string[];
  caution: string;
  message: string;
}

export type StoveState = "on" | "off" | "unknown";

export interface StoveStatus {
  state: StoveState;
  updatedAt: string | null;
  reminder: string;
}

export interface RecommendResponse {
  weather: WeatherSnapshot;
  recommendation: AttireRecommendation;
  stove: StoveStatus;
  notification: {
    sent: boolean;
    detail: string;
  };
}
