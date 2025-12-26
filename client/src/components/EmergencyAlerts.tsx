import { useEmergencyAlerts } from "@/hooks/use-weather";
import { AlertCircle, AlertTriangle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface EmergencyAlertsProps {
  city: string;
}

const severityColors = {
  low: "bg-blue-500/20 border-blue-500/30 text-blue-700 dark:text-blue-300",
  medium: "bg-yellow-500/20 border-yellow-500/30 text-yellow-700 dark:text-yellow-300",
  high: "bg-orange-500/20 border-orange-500/30 text-orange-700 dark:text-orange-300",
  critical: "bg-red-500/20 border-red-500/30 text-red-700 dark:text-red-300",
};

const severityBadges = {
  low: "bg-blue-500/20 text-blue-700 dark:text-blue-300",
  medium: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300",
  high: "bg-orange-500/20 text-orange-700 dark:text-orange-300",
  critical: "bg-red-500/20 text-red-700 dark:text-red-300",
};

export function EmergencyAlerts({ city }: EmergencyAlertsProps) {
  const { data: alertsData, isLoading, error } = useEmergencyAlerts(city);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading alerts...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-muted/30 rounded-xl border border-border">
        <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Unable to load emergency alerts</p>
      </div>
    );
  }

  const alerts = alertsData?.alerts || [];

  if (alerts.length === 0) {
    return (
      <div className="p-6 text-center bg-green-500/10 rounded-xl border border-green-500/20">
        <p className="text-sm text-green-700 dark:text-green-300 font-medium">No active emergency alerts for {city}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert, index) => (
        <motion.div
          key={alert.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`rounded-xl border p-4 ${severityColors[alert.severity as keyof typeof severityColors]}`}
        >
          <div className="flex items-start gap-3">
            {alert.severity === "critical" ? (
              <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-sm">{alert.title}</h4>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${severityBadges[alert.severity as keyof typeof severityBadges]}`}>
                  {alert.severity.toUpperCase()}
                </span>
              </div>
              <p className="text-sm mb-2 opacity-90">{alert.description}</p>
              <p className="text-xs opacity-75 italic">{alert.recommendation}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
