import { ArrowRight, CloudSun, Shirt } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { welcomeCopy, welcomeFeatures } from "@/lib/welcome-content";

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-background px-4 py-4 text-foreground md:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <section className="space-y-6">
          <Badge variant="secondary" className="gap-2">
            <CloudSun className="h-4 w-4" aria-hidden="true" />
            Welcome to Attire Signal
          </Badge>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">{welcomeCopy.title}.</h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{welcomeCopy.description}</p>
          </div>
          <Button asChild size="lg">
            <Link href="/">
              Open attire tool
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </section>

        <section className="grid gap-5">
          <Card className="overflow-hidden">
            <CardHeader className="border-b">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <Shirt aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>Today&apos;s alert</CardTitle>
                  <CardDescription>Example recommendation preview</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 p-5">
              <div className="rounded-md bg-primary p-5 text-primary-foreground">
                <p className="text-2xl font-bold">Wear a light layer.</p>
                <p className="mt-3 leading-7 text-primary-foreground/80">
                  Feels like 58F with wind and possible rain. Add a hoodie, water-resistant shoes, and an umbrella.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Metric label="Feels like" value="58F" />
                <Metric label="Rain" value="45%" />
                <Metric label="Wind" value="18 mph" />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            {welcomeFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <Icon className="h-5 w-5 text-ring" aria-hidden="true" />
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </main>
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
