"use client";

import { Bell, Camera, Loader2, Shirt, Sparkles } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAttireEmoji } from "@/lib/attire";
import { getFcmRegistrationToken } from "@/lib/firebase-web";
import { describeRainOutlook } from "@/lib/weather";
import type { GeoCoordinates, RecommendResponse } from "@/types/recommendation";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coordinates, setCoordinates] = useState<GeoCoordinates | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEnablingNotifications, setIsEnablingNotifications] = useState(false);
  const [fcmToken, setFcmToken] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("Browser notifications are optional.");
  const [result, setResult] = useState<RecommendResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    getFcmRegistrationToken()
      .then((token) => {
        setFcmToken(token);
        setNotificationStatus("Browser notifications enabled for this device.");
      })
      .catch(() => {
        setNotificationStatus("Click Enable notifications to turn browser notifications back on.");
      });
  }, []);

  async function startCamera() {
    setError("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOn(true);
      }
    } catch {
      setError("Camera permission was blocked or no camera is available.");
    }
  }

  async function getCurrentCoordinates() {
    if (!navigator.geolocation) {
      throw new Error("Location detection is not available in this browser.");
    }

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      });
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    };
  }

  async function sendRecommendation() {
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const currentCoordinates = coordinates ?? (await getCurrentCoordinates());
      setCoordinates(currentCoordinates);

      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          location: "",
          coordinates: currentCoordinates,
          fcmToken: fcmToken || undefined
        })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Could not create recommendation.");
      }

      const payload = (await response.json()) as RecommendResponse;
      setResult(payload);
      setNotificationStatus(payload.notification.detail);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create recommendation.");
    } finally {
      setIsLoading(false);
    }
  }

  async function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);

    setPhotoPreview(canvas.toDataURL("image/jpeg"));

    await sendRecommendation();
  }

  async function enableNotifications() {
    setIsEnablingNotifications(true);
    setError("");

    try {
      const token = await getFcmRegistrationToken();
      setFcmToken(token);
      setNotificationStatus("Browser notifications enabled for this device.");
    } catch (notificationError) {
      const message =
        notificationError instanceof Error ? notificationError.message : "Could not enable browser notifications.";
      setNotificationStatus(message);
      setError(message);
    } finally {
      setIsEnablingNotifications(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-4 text-foreground md:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <header className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Shirt aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase text-muted-foreground">Attire Signal</p>
            <h1 className="text-xl font-bold">Camera check-in</h1>
          </div>
        </header>

        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between space-y-0 border-b">
            <div>
              <CardTitle>Capture and send</CardTitle>
              <CardDescription>Start the camera, capture a photo, and get the outfit recommendation.</CardDescription>
            </div>
            <Button type="button" variant={fcmToken ? "secondary" : "default"} onClick={enableNotifications} disabled={isEnablingNotifications}>
              {isEnablingNotifications ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Bell aria-hidden="true" />}
              {fcmToken ? "Notifications on" : "Enable notifications"}
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="relative bg-primary">
              {photoPreview ? (
                <Image
                  className="aspect-[16/10] w-full object-cover"
                  src={photoPreview}
                  alt="Selected attire check-in"
                  width={1100}
                  height={688}
                  unoptimized
                />
              ) : (
                <video ref={videoRef} className="aspect-[16/10] w-full object-cover" autoPlay muted playsInline />
              )}
              {!photoPreview && !isCameraOn ? (
                <button
                  type="button"
                  className="absolute inset-0 grid place-items-center bg-primary text-primary-foreground transition hover:bg-primary/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  onClick={startCamera}
                  aria-label="Start camera"
                >
                  <div className="text-center">
                    <Camera className="mx-auto h-10 w-10" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold">Tap to start camera</p>
                  </div>
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 border-t bg-muted/50 p-4 sm:grid-cols-[1fr_1fr]">
              <Button type="button" variant="outline" onClick={startCamera}>
                <Camera aria-hidden="true" />
                {isCameraOn ? "Camera on" : "Start camera"}
              </Button>
              <Button type="button" disabled={!isCameraOn || isLoading} onClick={capturePhoto}>
                {isLoading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
                Capture
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendation</CardTitle>
            <CardDescription>
              {result
                ? `${result.recommendation.headline}. ${Math.round(result.weather.apparentTemperatureF)}F feels-like in ${result.weather.locationName}. ${result.recommendation.caution}`
                : "Your outfit recommendation will appear here."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {error ? (
              <div className="rounded-md border border-destructive/30 bg-background p-3 text-sm text-destructive">{error}</div>
            ) : null}
            {result ? (
              <>
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <Metric label="Feels like" value={`${Math.round(result.weather.apparentTemperatureF)}F`} />
                  <Metric label="Rain" value={`${Math.round(result.weather.precipitationProbability)}%`} />
                  <Metric label="Humidity" value={`${Math.round(result.weather.humidityPercent)}%`} />
                  <Metric label="Wind" value={`${Math.round(result.weather.windSpeedMph)} mph`} />
                </div>
                <div className="rounded-md border bg-muted/50 p-3 text-sm">
                  <span aria-hidden="true">{result.weather.rainOutlook.expectedAt ? "🌧️ " : "☀️ "}</span>
                  {describeRainOutlook(result.weather.rainOutlook)}.
                </div>
                <AttireItems label="Wear" items={result.recommendation.layers} />
                <AttireItems label="Add" items={result.recommendation.accessories} />
                <div
                  className={
                    result.stove.state === "on"
                      ? "rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive"
                      : result.stove.state === "off"
                        ? "rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground"
                        : "rounded-md border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900"
                  }
                >
                  {result.stove.reminder}
                </div>
                <div className="rounded-md bg-secondary p-3 text-sm font-semibold text-secondary-foreground">
                  {result.notification.detail}
                </div>
              </>
            ) : (
              <div className="flex min-h-28 items-center justify-center rounded-md border border-dashed bg-muted/50 text-sm font-semibold text-muted-foreground">
                Waiting for capture
              </div>
            )}
            <p className="text-sm leading-6 text-muted-foreground">{notificationStatus}</p>
          </CardContent>
        </Card>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </main>
  );
}

function AttireItems({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase text-muted-foreground">{label}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm font-medium"
          >
            <span className="text-base" aria-hidden="true">
              {getAttireEmoji(item)}
            </span>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <div className="text-xs font-semibold uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-bold">{value}</div>
    </div>
  );
}
