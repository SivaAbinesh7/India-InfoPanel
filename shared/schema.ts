import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  city: text("city").notNull(),
  searchedAt: timestamp("searched_at").defaultNow(),
});

export const insertSearchHistorySchema = createInsertSchema(searchHistory).pick({
  city: true,
});

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = z.infer<typeof insertSearchHistorySchema>;

// === API Schemas ===

export const citySchema = z.object({
  name: z.string(),
  state: z.string(),
});
export type City = z.infer<typeof citySchema>;

export const weatherSchema = z.object({
  city: z.string(),
  temperature: z.number(),
  condition: z.string(),
  humidity: z.number(),
  windSpeed: z.number(),
  feelsLike: z.number().optional(),
  uvIndex: z.number().optional(),
  chanceOfRain: z.number().optional(),
  visibility: z.number().optional(),
  pressure: z.number().optional(),
  icon: z.string().optional(),
});
export type WeatherData = z.infer<typeof weatherSchema>;

export const newsArticleSchema = z.object({
  title: z.string(),
  source: z.string().nullish().transform(v => v ?? "Unknown"),
  url: z.string().nullish().transform(v => v ?? "#"),
  publishedAt: z.string().nullish().transform(v => v ?? new Date().toISOString()),
  imageUrl: z.string().nullish().transform(v => v ?? undefined),
});
export type NewsArticle = z.infer<typeof newsArticleSchema>;

export const newsResponseSchema = z.object({
  city: z.string().optional(),
  articles: z.array(newsArticleSchema),
});
export type NewsResponse = z.infer<typeof newsResponseSchema>;

export const emergencyAlertSchema = z.object({
  id: z.string(),
  city: z.string(),
  type: z.string(),
  severity: z.string(),
  title: z.string(),
  description: z.string(),
  recommendation: z.string(),
  generatedAt: z.string(),
});
export type EmergencyAlert = z.infer<typeof emergencyAlertSchema>;

export const emergencyAlertsResponseSchema = z.object({
  city: z.string(),
  alerts: z.array(emergencyAlertSchema),
});
export type EmergencyAlertsResponse = z.infer<typeof emergencyAlertsResponseSchema>;
