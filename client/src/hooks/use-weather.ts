import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Fetch list of Indian cities
export function useCities() {
  return useQuery({
    queryKey: [api.cities.list.path],
    queryFn: async () => {
      const res = await fetch(api.cities.list.path);
      if (!res.ok) throw new Error("Failed to fetch cities");
      return api.cities.list.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours
  });
}

// Fetch weather for a specific city
export function useWeather(city: string) {
  return useQuery({
    queryKey: [api.weather.get.path, city],
    queryFn: async () => {
      const url = `/api/weather/${encodeURIComponent(city)}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Weather data not found");
        throw new Error("Failed to fetch weather");
      }
      
      return api.weather.get.responses[200].parse(await res.json());
    },
    enabled: !!city,
    refetchInterval: 1000 * 60 * 10, // Refetch every 10 mins
  });
}

// Fetch news for a specific city
export function useNews(city: string) {
  return useQuery({
    queryKey: [api.news.get.path, city],
    queryFn: async () => {
      const url = `/api/news/${encodeURIComponent(city)}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("News not found");
        throw new Error("Failed to fetch news");
      }
      
      const json = await res.json();
      const parsed = api.news.get.responses[200].safeParse(json);
      if (!parsed.success) {
        console.warn("News schema parse warning:", parsed.error.message);
        // Return raw data if schema is slightly off (e.g. null fields)
        return json as z.infer<typeof api.news.get.responses[200]>;
      }
      return parsed.data;
    },
    enabled: !!city,
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

// Fetch emergency alerts for a specific city
export function useEmergencyAlerts(city: string) {
  return useQuery({
    queryKey: [api.emergencyAlerts.get.path, city],
    queryFn: async () => {
      const url = `/api/emergency-alerts/${encodeURIComponent(city)}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Alerts not found");
        throw new Error("Failed to fetch emergency alerts");
      }
      
      const json = await res.json();
      const parsed = api.emergencyAlerts.get.responses[200].safeParse(json);
      if (!parsed.success) {
        console.warn("Alerts schema parse warning:", parsed.error.message);
        return json as z.infer<typeof api.emergencyAlerts.get.responses[200]>;
      }
      return parsed.data;
    },
    enabled: !!city,
    staleTime: 1000 * 60 * 15, // 15 minutes
  });
}

// Fetch live detection alerts using AI analysis
export function useLiveDetection(city: string) {
  return useQuery({
    queryKey: ["/api/live-detection", city],
    queryFn: async () => {
      const url = `/api/live-detection/${encodeURIComponent(city)}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Live detection not available");
        throw new Error("Failed to fetch live detection");
      }
      
      return res.json();
    },
    enabled: !!city,
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  });
}
