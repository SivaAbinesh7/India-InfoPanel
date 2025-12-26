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

    if (!OPENWEATHER_API_KEY) {
      // Mock data if no key
      return res.json({
        city: city,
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
      });
    }

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&units=metric&appid=${OPENWEATHER_API_KEY}`
      );
      
      if (!response.ok) {
        throw new Error(`Weather API Error: ${response.statusText}`);
      }

      const data = await response.json();
      
      const weatherData = {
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
      // Mock data
      return res.json({
        city: city,
        articles: [
          {
            title: `Development news from ${city}`,
            source: "India Times",
            url: "https://indiatimes.com",
            publishedAt: new Date().toISOString(),
            imageUrl: "https://placehold.co/600x400?text=News"
          },
          {
            title: "India wins Cricket Match",
            source: "Sports Daily",
            url: "https://sportsdaily.com",
            publishedAt: new Date().toISOString(),
            imageUrl: "https://placehold.co/600x400?text=Cricket"
          },
          {
            title: "Tech Innovation in India",
            source: "Tech News",
            url: "https://technews.com",
            publishedAt: new Date().toISOString(),
            imageUrl: "https://placehold.co/600x400?text=Tech"
          }
        ]
      });
    }

    try {
      const query = `${city} India`;
      const response = await fetch(
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&language=en&pageSize=5&apiKey=${NEWS_API_KEY}`
      );

      if (!response.ok) {
        throw new Error(`News API Error: ${response.statusText}`);
      }

      const data = await response.json();
      
      const articles = (data.articles || [])
        .map((article: any) => ({
          title: article.title,
          source: article.source.name,
          url: article.url,
          publishedAt: article.publishedAt,
          imageUrl: article.urlToImage
        }))
        .filter((a: any) => a.title !== "[Removed]");

      res.json({
        city: city,
        articles: articles
      });
    } catch (error) {
      console.error("News fetch error:", error);
      res.status(500).json({ message: "Failed to fetch news data" });
    }
  });

  // GET /api/emergency-alerts/:city
  app.get(api.emergencyAlerts.get.path, async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported" });
    }

    if (!OPENAI_API_KEY) {
      // Mock emergency alerts
      return res.json({
        city: city,
        alerts: [
          {
            id: "alert-1",
            city: city,
            type: "weather",
            severity: "medium",
            title: "Haze Advisory",
            description: "Air quality is moderate. Consider wearing masks for outdoor activities.",
            recommendation: "Limit outdoor activities, especially for elderly and children.",
            generatedAt: new Date().toISOString()
          }
        ]
      });
    }

    try {
      // Get current weather to inform emergency alerts
      const weatherResponse = await fetch(`http://localhost:5000/api/weather/${encodeURIComponent(city)}`);
      const weatherData = weatherResponse.ok ? await weatherResponse.json() : null;

      const prompt = `You are an emergency alert system for Indian cities. Based on the following weather data for ${city}, generate 1-3 critical alerts that citizens should know about.

Weather Data:
- Temperature: ${weatherData?.temperature}°C
- Condition: ${weatherData?.condition}
- Humidity: ${weatherData?.humidity}%
- Wind Speed: ${weatherData?.windSpeed} km/h
- UV Index: ${weatherData?.uvIndex}
- Chance of Rain: ${weatherData?.chanceOfRain}%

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
        throw new Error("OpenAI API failed");
      }

      const openaiData = await openaiResponse.json();
      const content = openaiData.choices?.[0]?.message?.content || "[]";
      
      // Parse the response - it should be a JSON array
      let alertsData = [];
      try {
        alertsData = JSON.parse(content.replace(/```json\n?|\n?```/g, "").trim());
        if (!Array.isArray(alertsData)) {
          alertsData = [alertsData];
        }
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", content);
        alertsData = [];
      }

      const alerts = alertsData.map((alert: any, index: number) => ({
        id: `alert-${index}`,
        city: city,
        type: alert.type || "weather",
        severity: alert.severity || "medium",
        title: alert.title || "Alert",
        description: alert.description || "No description",
        recommendation: alert.recommendation || "Stay informed",
        generatedAt: new Date().toISOString()
      }));

      res.json({
        city: city,
        alerts: alerts
      });
    } catch (error) {
      console.error("Emergency alerts fetch error:", error);
      // Return default alert on error
      res.json({
        city: city,
        alerts: [
          {
            id: "alert-default",
            city: city,
            type: "weather",
            severity: "low",
            title: "Stay Informed",
            description: "Check local weather updates regularly.",
            recommendation: "Monitor weather reports for your safety.",
            generatedAt: new Date().toISOString()
          }
        ]
      });
    }
  });

  // GET /api/live-detection/:city - AI-powered live threat detection
  app.get("/api/live-detection/:city", async (req, res) => {
    const city = req.params.city;

    if (!isValidIndianCity(city)) {
      return res.status(404).json({ message: "City not found or not supported" });
    }

    if (!OPENAI_API_KEY) {
      // Mock live detection
      return res.json({
        city: city,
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
      // Fetch real-time weather data
      const weatherResponse = await fetch(`http://localhost:5000/api/weather/${encodeURIComponent(city)}`);
      const weatherData = weatherResponse.ok ? await weatherResponse.json() : null;

      if (!weatherData) {
        throw new Error("Could not fetch weather data");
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
          temperature: 0.5, // Lower temperature for more focused responses
          max_tokens: 800
        })
      });

      if (!openaiResponse.ok) {
        console.error("OpenAI live detection error:", openaiResponse.status);
        throw new Error("OpenAI API failed");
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
        city: city,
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
      res.json({
        city: city,
        detections: [],
        timestamp: new Date().toISOString()
      });
    }
  });

  return httpServer;
}
