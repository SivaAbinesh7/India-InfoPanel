import { z } from 'zod';
import { weatherSchema, newsResponseSchema, citySchema, emergencyAlertsResponseSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  cities: {
    list: {
      method: 'GET' as const,
      path: '/api/cities',
      responses: {
        200: z.array(citySchema),
      },
    },
  },
  weather: {
    get: {
      method: 'GET' as const,
      path: '/api/weather/:city',
      responses: {
        200: weatherSchema,
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
  },
  news: {
    get: {
      method: 'GET' as const,
      path: '/api/news/:city',
      responses: {
        200: newsResponseSchema,
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
  },
  emergencyAlerts: {
    get: {
      method: 'GET' as const,
      path: '/api/emergency-alerts/:city',
      responses: {
        200: emergencyAlertsResponseSchema,
        404: errorSchemas.notFound,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
