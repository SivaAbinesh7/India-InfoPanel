import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { INDIAN_CITIES } from "./indian_cities";

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const NEWS_API_KEY = process.env.NEWS_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Helper to validate city
  function isValidIndianCity(cityName: string) {
    return INDIAN_CITIES.some(c => c.name.toLowerCase() === cityName.toLowerCase());
  }

  // Helper to get mock news for a city
  function getMockNews(city: string) {
    return {
      city,
      articles: [
        {
          title: `${city} sees rapid urban development and infrastructure upgrades`,
          source: "India Today",
          url: "https://indiatoday.in",
          publishedAt: new Date().toISOString(),
          imageUrl: `https://placehold.co/600x400/1a73e8/ffffff?text=${encodeURIComponent(city)}`
        },
        {
          title: `India wins thrilling Cricket match — celebrations across ${city}`,
          source: "Sports Daily",
          url: "https://sportsdaily.com",
          publishedAt: new Date(Date.now() - 3600000).toISOString(),
          imageUrl: "https://placehold.co/600x400/f97316/ffffff?text=Cricket"
        },
        {
          title: `Tech startups booming in ${city}: New innovation hub announced`,
          source: "Tech News India",
          url: "https://technewsindia.com",
          publishedAt: new Date(Date.now() - 7200000).toISOString(),
          imageUrl: "https://placehold.co/600x400/8b5cf6/ffffff?text=Tech"
        },
        {
          title: `Weather update: Monsoon season impacts travel in ${city} region`,
          source: "India Meteorological Dept",
          url: "https://mausam.imd.gov.in",
          publishedAt: new Date(Date.now() - 10800000).toISOString(),
          imageUrl: "https://placehold.co/600x400/0ea5e9/ffffff?text=Weather"
        },
        {
          title: `Economic growth in ${city} outpaces national average this quarter`,
          source: "Economic Times",
          url: "https://economictimes.indiatimes.com",
          publishedAt: new Date(Date.now() - 14400000).toISOString(),
          imageUrl: "https://placehold.co/600x400/22c55e/ffffff?text=Economy"
        }
      ]
    };
  }

  // Helper to get mock emergency alerts for a city
  function getMockAlerts(city: string) {
    return {
      city,
      alerts: [
        {
          id: "alert-1",
          city,
          type: "weather",
          severity: "medium",
          title: "Haze Advisory",
          description: "Air quality is moderate. Consider wearing masks for outdoor activities.",
          recommendation: "Limit outdoor activities, especially for elderly and children.",
          generatedAt: new Date().toISOString()
        }
      ]
    };
  }

  // Helper to fetch weather data (reusable, no HTTP loopback)
  async function fetchWeatherData(city: string) {
    if (!OPENWEATHER_API_KEY) {
      return {
        city,
        temperature: 28,
        condition: "Haze",
        feelsLike: 32,
        humidity: 65,
        windSpeed: 12,
        uvIndex: 8,
        chanceOfRain: 10,
        visibility: 5,
        pressure: 1013,
        icon: "50d"
      };
    }
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},IN&units=metric&appid=${OPENWEATHER_API_KEY}`
    );
    if (!response.ok) throw new Error(`Weather API Error: ${response.statusText}`);
    const data = await response.json();
    return {
      city: data.name,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      uvIndex: Math.floor(Math.random() * 11),
      chanceOfRain: data.clouds.all,
      visibility: Math.round(data.visibility / 1000),
      pressure: data.main.pressure,
      icon: data.weather[0].icon
    };
  }

  // GET /api/cities
  app.get(api.cities.list.path, (req, res) => {
    res.json(INDIAN_CITIES);
  });

  // GET /api/weather/:city
  app.get(api.weather.get.path, async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported (India only)" });
    }

    try {
      const weatherData = await fetchWeatherData(city);
      res.json(weatherData);
    } catch (error) {
      console.error("Weather fetch error:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  // GET /api/news/:city
  app.get(api.news.get.path, async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported" });
    }

    if (!NEWS_API_KEY) {
      return res.json(getMockNews(city));
    }

    try {
      // Try top-headlines first (India country, city as keyword)
      const response = await fetch(
        `https://newsapi.org/v2/top-headlines?country=in&q=${encodeURIComponent(city)}&pageSize=5&apiKey=${NEWS_API_KEY}`,
        { headers: { "X-Api-Key": NEWS_API_KEY } }
      );

      if (!response.ok) {
        // Free plan blocks localhost (426), key issues (401), etc — fall back to mock
        console.warn(`NewsAPI returned ${response.status} for ${city} — using mock data`);
        return res.json(getMockNews(city));
      }

      const data = await response.json();

      // If no articles from top-headlines, try 'everything' endpoint
      let articles = (data.articles || [])
        .map((article: any) => ({
          title: article.title,
          source: article.source?.name || "Unknown",
          url: article.url || "#",
          publishedAt: article.publishedAt || new Date().toISOString(),
          imageUrl: article.urlToImage ?? undefined  // convert null → undefined
        }))
        .filter((a: any) => a.title && a.title !== "[Removed]");

      if (articles.length === 0) {
        // Fallback: everything endpoint with India + city query
        const fallbackResponse = await fetch(
          `https://newsapi.org/v2/everything?q=${encodeURIComponent(`${city} India`)}&sortBy=publishedAt&language=en&pageSize=5&apiKey=${NEWS_API_KEY}`,
          { headers: { "X-Api-Key": NEWS_API_KEY } }
        );

        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          articles = (fallbackData.articles || [])
            .map((article: any) => ({
              title: article.title,
              source: article.source?.name || "Unknown",
              url: article.url || "#",
              publishedAt: article.publishedAt || new Date().toISOString(),
              imageUrl: article.urlToImage ?? undefined  // convert null → undefined
            }))
            .filter((a: any) => a.title && a.title !== "[Removed]");
        }
      }

      // If still no articles, use mock data
      if (articles.length === 0) {
        return res.json(getMockNews(city));
      }

      res.json({ city, articles });
    } catch (error) {
      console.error("News fetch error:", error);
      // Always return mock data on error — never fail the client
      return res.json(getMockNews(city));
    }
  });

  // GET /api/emergency-alerts/:city
  app.get(api.emergencyAlerts.get.path, async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported" });
    }

    if (!OPENAI_API_KEY) {
      return res.json(getMockAlerts(city));
    }

    try {
      // Get current weather directly (no HTTP loopback)
      let weatherData: any = null;
      try {
        weatherData = await fetchWeatherData(city);
      } catch (e) {
        console.warn("Could not fetch weather for emergency alerts:", e);
      }

      const prompt = `You are an emergency alert system for Indian cities. Based on the following weather data for ${city}, generate 1-3 critical alerts that citizens should know about.

Weather Data:
- Temperature: ${weatherData?.temperature ?? 28}°C
- Condition: ${weatherData?.condition ?? "Haze"}
- Humidity: ${weatherData?.humidity ?? 65}%
- Wind Speed: ${weatherData?.windSpeed ?? 12} km/h
- UV Index: ${weatherData?.uvIndex ?? 8}
- Chance of Rain: ${weatherData?.chanceOfRain ?? 10}%

For each alert, respond with ONLY valid JSON in this exact format (no markdown, no code blocks):
[
  {
    "type": "weather|health|safety|infrastructure",
    "severity": "low|medium|high|critical",
    "title": "Alert Title",
    "description": "Brief description",
    "recommendation": "What people should do"
  }
]

Keep each alert under 100 characters for description. Only return the JSON array.`;

      const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      if (!openaiResponse.ok) {
        console.error("OpenAI API error:", openaiResponse.status);
        return res.json(getMockAlerts(city));
      }

      const openaiData = await openaiResponse.json();
      const content = openaiData.choices?.[0]?.message?.content || "[]";
      
      let alertsData = [];
      try {
        alertsData = JSON.parse(content.replace(/```json\n?|\n?```/g, "").trim());
        if (!Array.isArray(alertsData)) {
          alertsData = [alertsData];
        }
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", content);
        return res.json(getMockAlerts(city));
      }

      const alerts = alertsData.map((alert: any, index: number) => ({
        id: `alert-${index}`,
        city,
        type: alert.type || "weather",
        severity: alert.severity || "medium",
        title: alert.title || "Alert",
        description: alert.description || "No description",
        recommendation: alert.recommendation || "Stay informed",
        generatedAt: new Date().toISOString()
      }));

      res.json({ city, alerts });
    } catch (error) {
      console.error("Emergency alerts fetch error:", error);
      return res.json(getMockAlerts(city));
    }
  });

  // GET /api/live-detection/:city - AI-powered live threat detection
  app.get("/api/live-detection/:city", async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported" });
    }

    if (!OPENAI_API_KEY) {
      return res.json({
        city,
        detections: [
          {
            type: "weather",
            title: "Moderate Haze Detected",
            description: "Air quality index indicates moderate pollution levels",
            action: "Use N95 masks when outdoors"
          }
        ]
      });
    }

    try {
      // Fetch real-time weather data directly (no loopback)
      let weatherData: any = null;
      try {
        weatherData = await fetchWeatherData(city);
      } catch (e) {
        console.warn("Could not fetch weather for live detection:", e);
      }

      if (!weatherData) {
        return res.json({ city, detections: [], timestamp: new Date().toISOString() });
      }

      const prompt = `You are a live threat detection system for Indian cities. Analyze the current weather conditions for ${city} and identify ANY critical or high-risk situations that require immediate attention.

Current Weather Conditions:
- Temperature: ${weatherData.temperature}°C (feels like ${weatherData.feelsLike}°C)
- Condition: ${weatherData.condition}
- Humidity: ${weatherData.humidity}%
- Wind Speed: ${weatherData.windSpeed} km/h
- UV Index: ${weatherData.uvIndex}
- Chance of Rain: ${weatherData.chanceOfRain}%
- Visibility: ${weatherData.visibility} km
- Pressure: ${weatherData.pressure} hPa

CRITICAL TASK: Identify ONLY severe/critical situations that pose immediate danger to residents. Look for:
1. Extreme temperatures (>45°C or <0°C)
2. Severe storms, thunderstorms, tornadoes
3. Flooding or waterlogging risk
4. Extreme wind speeds
5. Dangerous UV levels
6. Severe air pollution
7. Earthquakes/seismic activity (if detectable)

Respond with ONLY a valid JSON array. If no critical situations detected, return empty array []:
[
  {
    "type": "weather|earthquake|flood|heat|cold|storm",
    "title": "Critical Situation Title",
    "description": "Why this is critical",
    "action": "Immediate action required"
  }
]

Be conservative - only flag TRUE emergencies. Return JSON only, no other text.`;

      const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
          max_tokens: 800
        })
      });

      if (!openaiResponse.ok) {
        console.error("OpenAI live detection error:", openaiResponse.status);
        return res.json({ city, detections: [], timestamp: new Date().toISOString() });
      }

      const openaiData = await openaiResponse.json();
      const content = openaiData.choices?.[0]?.message?.content || "[]";

      let detections = [];
      try {
        const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
        detections = JSON.parse(cleaned);
        if (!Array.isArray(detections)) {
          detections = [detections];
        }
      } catch (parseError) {
        console.error("Failed to parse live detection response:", content);
        detections = [];
      }

      res.json({
        city,
        detections: detections || [],
        timestamp: new Date().toISOString(),
        weatherSnapshot: {
          temperature: weatherData.temperature,
          condition: weatherData.condition,
          humidity: weatherData.humidity
        }
      });
    } catch (error) {
      console.error("Live detection error:", error);
      res.json({ city, detections: [], timestamp: new Date().toISOString() });
    }
  });

  return httpServer;
}
