import { z } from 'zod';
import { 
  insertUserSchema, insertMemberSchema, insertContributionSchema, 
  insertMemberTypeSchema, insertPastorSchema, insertOfficioSchema,
  users, members, contributions, memberTypes, pastores, officios 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: { 200: z.object({ message: z.string() }) },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: { 200: z.custom<typeof users.$inferSelect>(), 401: errorSchemas.unauthorized },
    },
  },
  config: {
    memberTypes: {
      list: { method: 'GET' as const, path: '/api/config/member-types', responses: { 200: z.array(z.custom<typeof memberTypes.$inferSelect>()) } },
      create: { method: 'POST' as const, path: '/api/config/member-types', input: insertMemberTypeSchema, responses: { 201: z.custom<typeof memberTypes.$inferSelect>() } },
      delete: { method: 'DELETE' as const, path: '/api/config/member-types/:id', responses: { 200: z.void() } },
    },
    pastores: {
      list: { method: 'GET' as const, path: '/api/config/pastores', responses: { 200: z.array(z.custom<typeof pastores.$inferSelect>()) } },
      create: { method: 'POST' as const, path: '/api/config/pastores', input: insertPastorSchema, responses: { 201: z.custom<typeof pastores.$inferSelect>() } },
      delete: { method: 'DELETE' as const, path: '/api/config/pastores/:id', responses: { 200: z.void() } },
    },
    officios: {
      list: { method: 'GET' as const, path: '/api/config/officios', responses: { 200: z.array(z.custom<typeof officios.$inferSelect>()) } },
      create: { method: 'POST' as const, path: '/api/config/officios', input: insertOfficioSchema, responses: { 201: z.custom<typeof officios.$inferSelect>() } },
      delete: { method: 'DELETE' as const, path: '/api/config/officios/:id', responses: { 200: z.void() } },
    },
  },
  members: {
    list: {
      method: 'GET' as const,
      path: '/api/members',
      responses: { 200: z.array(z.custom<typeof members.$inferSelect & { memberType: any, officio: any, pastor: any }>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/members/:id',
      responses: { 200: z.custom<typeof members.$inferSelect>(), 404: errorSchemas.notFound },
    },
    create: {
      method: 'POST' as const,
      path: '/api/members',
      input: insertMemberSchema,
      responses: { 201: z.custom<typeof members.$inferSelect>(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/members/:id',
      input: insertMemberSchema.partial(),
      responses: { 200: z.custom<typeof members.$inferSelect>(), 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const, path: '/api/members/:id', responses: { 200: z.void(), 404: errorSchemas.notFound },
    },
  },
  contributions: {
    list: {
      method: 'GET' as const,
      path: '/api/contributions',
      input: z.object({ memberId: z.string().optional(), startDate: z.string().optional(), endDate: z.string().optional(), category: z.string().optional() }).optional(),
      responses: { 200: z.array(z.custom<typeof contributions.$inferSelect & { member: typeof members.$inferSelect | null }>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/contributions',
      input: insertContributionSchema,
      responses: { 201: z.custom<typeof contributions.$inferSelect>(), 400: errorSchemas.validation },
    },
    delete: {
      method: 'DELETE' as const, path: '/api/contributions/:id', responses: { 200: z.void(), 404: errorSchemas.notFound },
    },
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats',
      responses: {
        200: z.object({
          totalMonth: z.number(),
          totalYear: z.number(),
          countMonth: z.number(),
          recentContributions: z.array(z.custom<typeof contributions.$inferSelect & { member: typeof members.$inferSelect | null }>()),
          monthlyData: z.array(z.object({ name: z.string(), total: z.number() })),
          byTypeData: z.array(z.object({ name: z.string(), value: z.number() })),
        }),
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
