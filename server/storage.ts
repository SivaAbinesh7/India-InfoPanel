import { db } from "./db";
import { searchHistory, type InsertSearchHistory, type SearchHistory } from "@shared/schema";

export interface IStorage {
  // We can add simple logging of searches if we want, but it's optional for MVP.
  // We'll keep it minimal.
  logSearch(city: string): Promise<SearchHistory | null>;
  getRecentSearches(): Promise<SearchHistory[]>;
}

export class DatabaseStorage implements IStorage {
  async logSearch(city: string): Promise<SearchHistory | null> {
    if (!db) return null;
    const [entry] = await db.insert(searchHistory).values({ city }).returning();
    return entry;
  }

  async getRecentSearches(): Promise<SearchHistory[]> {
    if (!db) return [];
    return await db.select().from(searchHistory).limit(10);
  }
}

export const storage = new DatabaseStorage();
