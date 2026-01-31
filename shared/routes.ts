import { z } from 'zod';
import { insertWordSchema, words } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  words: {
    list: {
      method: 'GET' as const,
      path: '/api/words',
      responses: {
        200: z.array(z.custom<typeof words.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/words',
      input: insertWordSchema,
      responses: {
        201: z.custom<typeof words.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/words/:id',
      input: insertWordSchema.partial(),
      responses: {
        200: z.custom<typeof words.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/words/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
  training: {
    session: {
      method: 'GET' as const,
      path: '/api/training/session',
      responses: {
        200: z.array(z.custom<typeof words.$inferSelect>()), // Returns list of due words
        401: errorSchemas.unauthorized,
      },
    },
    submit: {
      method: 'POST' as const,
      path: '/api/training/submit',
      input: z.object({
        wordId: z.number(),
        known: z.boolean(),
      }),
      responses: {
        200: z.custom<typeof words.$inferSelect>(), // Returns updated word
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  }
};

// ============================================
// HELPER
// ============================================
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

// ============================================
// TYPES
// ============================================
export type WordInput = z.infer<typeof api.words.create.input>;
export type TrainingSubmitInput = z.infer<typeof api.training.submit.input>;
