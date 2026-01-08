import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === Enums ===
export const userRoles = ["admin", "pastor", "treasurer"] as const;
export const memberTypes = ["membro", "congregado", "visitante"] as const;
export const contributionTypes = ["dizimo", "oferta", "periodica", "mensal", "especial"] as const;

// === Users Table ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: userRoles }).notNull().default("treasurer"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });

// === Members Table ===
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  address: text("address"),
  department: text("department"), // e.g., Louvor, Jovens, etc.
  memberType: text("member_type", { enum: memberTypes }).notNull().default("membro"),
  createdAt: timestamp("created_at").defaultNow(),
  active: boolean("active").default(true),
});

export const insertMemberSchema = createInsertSchema(members).omit({ id: true, createdAt: true });

// === Contributions Table ===
export const contributions = pgTable("contributions", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id),
  amount: integer("amount").notNull(), // Stored in cents
  date: date("date").notNull(),
  type: text("type", { enum: contributionTypes }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertContributionSchema = createInsertSchema(contributions).omit({ id: true, createdAt: true });

// === Relations ===
export const membersRelations = relations(members, ({ many }) => ({
  contributions: many(contributions),
}));

export const contributionsRelations = relations(contributions, ({ one }) => ({
  member: one(members, {
    fields: [contributions.memberId],
    references: [members.id],
  }),
}));

// === Types ===
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Member = typeof members.$inferSelect;
export type InsertMember = z.infer<typeof insertMemberSchema>;

export type Contribution = typeof contributions.$inferSelect;
export type InsertContribution = z.infer<typeof insertContributionSchema>;

// === API Types ===
// Contribution with Member details
export type ContributionWithMember = Contribution & { member: Member | null };

// Dashboard Stats
export type DashboardStats = {
  totalMonth: number;
  totalYear: number;
  countMonth: number;
  recentContributions: ContributionWithMember[];
  monthlyData: { name: string; total: number }[];
  byTypeData: { name: string; value: number }[];
};
