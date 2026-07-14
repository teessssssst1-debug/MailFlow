import { lazy, Suspense, type ElementType } from "react";
import {
  ArrowDownRight,
  Mail,
  MousePointerClick,
  Send,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import overview from "@/fixtures/overview.json";
import { cn } from "@/lib/utils";

const VolumeChart = lazy(() =>
  import("@/components/VolumeChart").then((m) => ({ default: m.VolumeChart })),
);

const KPI_ICONS: Record<string, ElementType> = {
  sent: Send,
  delivery: TrendingUp,
  open: Mail,
  bounce: ArrowDownRight,
};

function formatCount(value: number): string {
  return value.toLocaleString();
}

function computeDropOff(current: number, previous: number): string | null {
  if (previous === 0 || current >= previous) return null;
  const pct = ((previous - current) / previous) * 100;
  return `${pct.toFixed(1)}% drop-off`;
}

const Overview = () => {
  const { kpis, pipeline, volume } = overview;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = KPI_ICONS[kpi.id] ?? Mail;
          const isDanger = kpi.id === "bounce";

          return (
            <Card
              key={kpi.id}
              className={cn(
                "relative overflow-hidden",
                isDanger && "border-destructive/20",
              )}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  {kpi.title}
                </CardDescription>
                <div
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg",
                    isDanger
                      ? "bg-destructive/10 text-destructive"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <p
                  className={cn(
                    "text-3xl font-bold tracking-tight",
                    isDanger && "text-destructive",
                  )}
                >
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {kpi.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Sending volume</CardTitle>
            <CardDescription>Emails sent per day (last 7 days)</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">
                  Loading chart…
                </div>
              }
            >
              <VolumeChart data={volume} />
            </Suspense>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MousePointerClick className="size-4 text-primary" />
              Delivery pipeline
            </CardTitle>
            <CardDescription>Funnel with stage drop-off</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {pipeline.map((stage, index) => {
              const previous = index > 0 ? pipeline[index - 1].count : null;
              const maxCount = pipeline[0].count;
              const width = maxCount > 0 ? (stage.count / maxCount) * 100 : 0;
              const dropOff =
                previous !== null
                  ? computeDropOff(stage.count, previous)
                  : null;

              return (
                <div key={stage.status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{stage.status}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {formatCount(stage.count)}
                    </span>
                  </div>
                  <Progress value={width} className="h-2" />
                  {dropOff && (
                    <p className="text-xs text-muted-foreground">{dropOff}</p>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;
