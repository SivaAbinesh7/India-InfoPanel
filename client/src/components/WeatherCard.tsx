import { useWeather } from "@/hooks/use-weather";
import { Cloud, Droplets, Wind, Thermometer, MapPin, Loader2, Sun, CloudRain, CloudLightning, CloudSnow } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

interface WeatherCardProps {
  city: string;
}

export function WeatherCard({ city }: WeatherCardProps) {
  const { data: weather, isLoading, error } = useWeather(city);

  if (isLoading) {
    return (
      <div className="h-[400px] w-full bg-white rounded-3xl shadow-sm border border-border/50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Loading forecast...</p>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="h-[400px] w-full bg-destructive/5 rounded-3xl border border-destructive/20 flex items-center justify-center p-6">
        <div className="text-center">
          <CloudLightning className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-bold text-destructive">Weather Unavailable</h3>
          <p className="text-muted-foreground mt-2">
            Could not fetch weather data for {city}. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  // Helper to get icon based on condition
  const getWeatherIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes("rain") || c.includes("drizzle")) return <CloudRain className="h-16 w-16 text-blue-500" />;
    if (c.includes("storm") || c.includes("thunder")) return <CloudLightning className="h-16 w-16 text-yellow-500" />;
    if (c.includes("snow")) return <CloudSnow className="h-16 w-16 text-cyan-300" />;
    if (c.includes("cloud")) return <Cloud className="h-16 w-16 text-gray-400" />;
    return <Sun className="h-16 w-16 text-orange-400" />;
  };

  const getGradient = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes("rain") || c.includes("drizzle")) return "from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900";
    if (c.includes("clear") || c.includes("sun")) return "from-orange-50 to-amber-100 dark:from-orange-950 dark:to-amber-900";
    return "from-gray-50 to-slate-100 dark:from-gray-900 dark:to-slate-800";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-3xl border border-border/50 shadow-lg bg-gradient-to-br ${getGradient(weather.condition)}`}
    >
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center text-primary mb-1">
              <MapPin className="h-5 w-5 mr-2" />
              <span className="font-bold tracking-wide uppercase text-sm">Current Location</span>
            </div>
            <h2 className="text-4xl font-display font-bold text-foreground">{weather.city}</h2>
            <p className="text-muted-foreground font-medium mt-1">
              {format(new Date(), "EEEE, d MMMM yyyy")}
            </p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-white/50">
             {getWeatherIcon(weather.condition)}
          </div>
        </div>

        {/* Main Temperature */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-start">
              <span className="text-7xl font-display font-bold text-foreground">
                {Math.round(weather.temperature)}
              </span>
              <span className="text-3xl font-display font-bold text-muted-foreground mt-2">°C</span>
            </div>
            <p className="text-xl font-medium text-foreground capitalize mt-2 flex items-center">
              {weather.condition}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/50 hover:bg-white/80 transition-colors">
            <div className="flex items-center text-muted-foreground mb-2">
              <Droplets className="h-4 w-4 mr-2 text-blue-500" />
              <span className="text-sm font-semibold">Humidity</span>
            </div>
            <p className="text-2xl font-bold font-display">{weather.humidity}%</p>
          </div>

          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/50 hover:bg-white/80 transition-colors">
            <div className="flex items-center text-muted-foreground mb-2">
              <Wind className="h-4 w-4 mr-2 text-teal-500" />
              <span className="text-sm font-semibold">Wind Speed</span>
            </div>
            <p className="text-2xl font-bold font-display">{weather.windSpeed} km/h</p>
          </div>
        </div>
      </div>
      
      {/* Decorative background element */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
    </motion.div>
  );
}
