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

export const expenseTypes = pgTable("expense_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
});

// === Users Table ===
export const userRoles = ["admin", "secretaria", "tesouraria", "viewer"] as const;

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role", { enum: userRoles }).notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Members Table ===
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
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
  amount: integer("amount"), // Em centavos (KZ)
  materialDescription: text("material_description"),
  quantity: text("quantity"),
  date: date("date").notNull(),
  type: text("type", { enum: contributionTypes }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Cash Table ===
export const cashTypes = ["INCOME", "EXPENSE"] as const;

export const cash = pgTable("cash", {
  id: serial("id").primaryKey(),
  type: text("type", { enum: cashTypes }).notNull(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(), // Em centavos (KZ)
  date: date("date").notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  expenseTypeId: integer("expense_type_id").references(() => expenseTypes.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// === Schemas Zod ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertMemberSchema = createInsertSchema(members, {
  email: z.string().email("E-mail inválido"),
  fullName: z.string().min(1, "Nome é obrigatório"),
}).omit({ id: true, createdAt: true });

export const insertContributionSchema = createInsertSchema(contributions, {
  amount: z.number().positive("O valor deve ser positivo").nullable().optional(),
}).omit({ id: true, createdAt: true });

export const insertMemberTypeSchema = createInsertSchema(memberTypes).omit({ id: true });
export const insertPastorSchema = createInsertSchema(pastores).omit({ id: true });
export const insertOfficioSchema = createInsertSchema(officios).omit({ id: true });

export const insertExpenseTypeSchema = createInsertSchema(expenseTypes).omit({ id: true });
export const insertCashSchema = createInsertSchema(cash, {
  amount: z.number().positive("O valor deve ser positivo"),
  description: z.string().min(1, "Descrição é obrigatória"),
}).omit({ id: true, createdAt: true });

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

export const cashRelations = relations(cash, ({ one }) => ({
  user: one(users, { fields: [cash.userId], references: [users.id] }),
  expenseType: one(expenseTypes, { fields: [cash.expenseTypeId], references: [expenseTypes.id] }),
}));

// === Types ===
export type User = typeof users.$inferSelect;
export type Member = typeof members.$inferSelect;
export type Contribution = typeof contributions.$inferSelect;
export type MemberType = typeof memberTypes.$inferSelect;
export type Pastor = typeof pastores.$inferSelect;
export type Officio = typeof officios.$inferSelect;
export type ExpenseType = typeof expenseTypes.$inferSelect;
export type Cash = typeof cash.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type InsertContribution = z.infer<typeof insertContributionSchema>;
export type InsertCash = z.infer<typeof insertCashSchema>;

export type ContributionWithMember = Contribution & { member: Member | null };
export type CashWithDetails = Cash & { user: User; expenseType: ExpenseType | null };

export type DashboardStats = {
  totalMonth: number;
  totalYear: number;
  countMonth: number;
  cashBalance: number;
  recentContributions: ContributionWithMember[];
  monthlyData: { name: string; total: number }[];
  byTypeData: { name: string; value: number }[];
  materialCount: number;
  materialByType: { name: string; value: number }[];
};
