export interface RecommendRequest {
  location: string;
  coordinates?: GeoCoordinates;
  fcmToken?: string;
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface WeatherSnapshot {
  locationName: string;
  temperatureF: number;
  apparentTemperatureF: number;
  precipitationProbability: number;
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

export interface RecommendResponse {
  weather: WeatherSnapshot;
  recommendation: AttireRecommendation;
  notification: {
    sent: boolean;
    detail: string;
  };
}
