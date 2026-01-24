import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === Tabelas de Configuração ===

export const memberTypes = pgTable("member_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
});

export const pastores = pgTable("pastores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone"),
  church: text("church"),
});

export const officios = pgTable("officios", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

// === Users Table ===
export const userRoles = ["admin", "pastor", "tesoureiro"] as const;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: userRoles }).notNull().default("tesoureiro"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Members Table ===
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  address: text("address"),
  department: text("department"),
  memberTypeId: integer("member_type_id").references(() => memberTypes.id),
  officioId: integer("officio_id").references(() => officios.id),
  pastorId: integer("pastor_id").references(() => pastores.id),
  createdAt: timestamp("created_at").defaultNow(),
  active: boolean("active").default(true),
});

// === Contributions Table ===
export const contributionCategory = ["VALOR", "MATERIAL"] as const;
export const contributionTypes = ["dizimo", "oferta", "periodica", "mensal", "especial"] as const;

export const contributions = pgTable("contributions", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id, { onDelete: 'cascade' }),
  category: text("category", { enum: contributionCategory }).notNull().default("VALOR"),
  amount: integer("amount"), // Em centavos
  materialDescription: text("material_description"),
  quantity: text("quantity"),
  date: date("date").notNull(),
  type: text("type", { enum: contributionTypes }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Schemas Zod ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertMemberSchema = createInsertSchema(members).omit({ id: true, createdAt: true });
export const insertContributionSchema = createInsertSchema(contributions).omit({ id: true, createdAt: true });
export const insertMemberTypeSchema = createInsertSchema(memberTypes).omit({ id: true });
export const insertPastorSchema = createInsertSchema(pastores).omit({ id: true });
export const insertOfficioSchema = createInsertSchema(officios).omit({ id: true });

// === Relations ===
export const membersRelations = relations(members, ({ one, many }) => ({
  contributions: many(contributions),
  memberType: one(memberTypes, { fields: [members.memberTypeId], references: [memberTypes.id] }),
  officio: one(officios, { fields: [members.officioId], references: [officios.id] }),
  pastor: one(pastores, { fields: [members.pastorId], references: [pastores.id] }),
}));

export const contributionsRelations = relations(contributions, ({ one }) => ({
  member: one(members, { fields: [contributions.memberId], references: [members.id] }),
}));

// === Types ===
export type User = typeof users.$inferSelect;
export type Member = typeof members.$inferSelect;
export type Contribution = typeof contributions.$inferSelect;
export type MemberType = typeof memberTypes.$inferSelect;
export type Pastor = typeof pastores.$inferSelect;
export type Officio = typeof officios.$inferSelect;

export type ContributionWithMember = Contribution & { member: Member | null };

export type DashboardStats = {
  totalMonth: number;
  totalYear: number;
  countMonth: number;
  recentContributions: ContributionWithMember[];
  monthlyData: { name: string; total: number }[];
  byTypeData: { name: string; value: number }[];
};
