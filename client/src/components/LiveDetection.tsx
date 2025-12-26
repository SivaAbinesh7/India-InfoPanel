import { useLiveDetection } from "@/hooks/use-weather";
import { AlertTriangle, Loader2, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface LiveDetectionProps {
  city: string;
}

export function LiveDetection({ city }: LiveDetectionProps) {
  const { data: detectionData, isLoading, error } = useLiveDetection(city);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-xl border-2 border-orange-200 dark:border-orange-800">
        <Loader2 className="h-6 w-6 animate-spin text-orange-600 dark:text-orange-400" />
        <span className="ml-2 text-orange-900 dark:text-orange-200 font-semibold">Scanning for critical situations...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center bg-yellow-50 dark:bg-yellow-950/20 rounded-xl border-2 border-yellow-300 dark:border-yellow-700">
        <AlertTriangle className="h-8 w-8 text-yellow-600 dark:text-yellow-400 mx-auto mb-2" />
        <p className="text-sm text-yellow-800 dark:text-yellow-200">Live detection unavailable</p>
      </div>
    );
  }

  const alerts = detectionData?.detections || [];

  if (alerts.length === 0) {
    return (
      <div className="p-8 text-center bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-xl border-2 border-green-300 dark:border-green-700 shadow-lg">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Zap className="h-6 w-6 text-green-600 dark:text-green-400 animate-bounce" />
          <p className="text-lg text-green-800 dark:text-green-200 font-bold">No critical situations detected</p>
        </div>
        <p className="text-sm text-green-700 dark:text-green-300">All systems normal for {city}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-950/40 dark:to-orange-950/40 border-2 border-red-400 dark:border-red-600 mb-4 shadow-lg">
        <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 flex-shrink-0 animate-pulse" />
        <span className="text-base font-bold text-red-800 dark:text-red-200">{alerts.length} CRITICAL SITUATION(S) DETECTED</span>
      </div>

      {alerts.map((alert: any, index: number) => (
        <motion.div
          key={`${alert.type}-${index}`}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="rounded-xl border-2 p-5 bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-950/40 dark:to-orange-950/40 border-red-500 dark:border-red-600 text-red-900 dark:text-red-100 shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-start gap-4">
            <Zap className="h-6 w-6 flex-shrink-0 mt-0.5 text-red-700 dark:text-red-400 animate-pulse" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-base text-red-900 dark:text-red-100">{alert.title}</h4>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-600 dark:bg-red-700 text-white animate-pulse">
                  ⚠️ CRITICAL
                </span>
              </div>
              <p className="text-sm mb-3 font-semibold text-red-800 dark:text-red-200">{alert.description}</p>
              <div className="bg-red-700/20 dark:bg-red-900/40 rounded-lg p-3 border border-red-500 dark:border-red-600">
                <p className="text-xs font-bold text-red-900 dark:text-red-100">🚨 IMMEDIATE ACTION REQUIRED:</p>
                <p className="text-sm font-semibold text-red-800 dark:text-red-200 mt-1">{alert.action}</p>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
