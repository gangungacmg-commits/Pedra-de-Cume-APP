import { db } from "./db";
import {
  users, members, contributions, memberTypes, pastores, officios, expenseTypes, cash,
  type User, type InsertUser,
  type Member, type InsertMember,
  type Contribution, type InsertContribution,
  type MemberType, type Pastor, type Officio,
  type ExpenseType, type Cash, type InsertCash,
  type DashboardStats
} from "@shared/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: number): Promise<void>;

  getMembers(): Promise<any[]>;
  getMember(id: number): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: number, member: Partial<InsertMember>): Promise<Member>;
  deleteMember(id: number): Promise<void>;

  getContributions(filters?: { memberId?: number; startDate?: string; endDate?: string; category?: string }): Promise<any[]>;
  createContribution(contribution: InsertContribution): Promise<Contribution>;
  deleteContribution(id: number): Promise<void>;

  getDashboardStats(): Promise<DashboardStats>;

  getMemberTypes(): Promise<MemberType[]>;
  createMemberType(data: any): Promise<MemberType>;
  deleteMemberType(id: number): Promise<void>;

  getPastores(): Promise<Pastor[]>;
  createPastor(data: any): Promise<Pastor>;
  deletePastor(id: number): Promise<void>;

  getOfficios(): Promise<Officio[]>;
  createOfficio(data: any): Promise<Officio>;
  deleteOfficio(id: number): Promise<void>;

  getExpenseTypes(): Promise<ExpenseType[]>;
  createExpenseType(data: any): Promise<ExpenseType>;
  deleteExpenseType(id: number): Promise<void>;

  getCashTransactions(filters?: { startDate?: string; endDate?: string; type?: string; expenseTypeId?: number }): Promise<any[]>;
  createCashTransaction(data: InsertCash): Promise<Cash>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.fullName);
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }
  async deleteUser(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getMembers(): Promise<any[]> {
    return await db.query.members.findMany({
      with: { memberType: true, officio: true, pastor: true },
      orderBy: [members.fullName],
    });
  }
  async getMember(id: number): Promise<Member | undefined> {
    const [member] = await db.select().from(members).where(eq(members.id, id));
    return member;
  }
  async createMember(insertMember: InsertMember): Promise<Member> {
    const [member] = await db.insert(members).values(insertMember).returning();
    return member;
  }
  async updateMember(id: number, updates: Partial<InsertMember>): Promise<Member> {
    const [updated] = await db.update(members).set(updates).where(eq(members.id, id)).returning();
    return updated;
  }
  async deleteMember(id: number): Promise<void> {
    await db.delete(contributions).where(eq(contributions.memberId, id));
    await db.delete(members).where(eq(members.id, id));
  }

  async getContributions(filters?: { memberId?: number; startDate?: string; endDate?: string; category?: string }): Promise<any[]> {
    const conditions = [];
    if (filters?.memberId) conditions.push(eq(contributions.memberId, filters.memberId));
    if (filters?.startDate) conditions.push(gte(contributions.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(contributions.date, filters.endDate));
    if (filters?.category) conditions.push(eq(contributions.category, filters.category as any));

    return await db.query.contributions.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      with: { member: true },
      orderBy: [desc(contributions.date), desc(contributions.id)],
    });
  }
  async createContribution(insertContribution: InsertContribution): Promise<Contribution> {
    const [contribution] = await db.insert(contributions).values(insertContribution).returning();
    return contribution;
  }
  async deleteContribution(id: number): Promise<void> {
    await db.delete(contributions).where(eq(contributions.id, id));
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];

    const monthlyResult = await db.select({
      sum: sql<number>`sum(${contributions.amount})`,
      count: sql<number>`count(*)`
    }).from(contributions).where(and(gte(contributions.date, startOfMonth), eq(contributions.category, 'VALOR')));

    const yearlyResult = await db.select({
      sum: sql<number>`sum(${contributions.amount})`
    }).from(contributions).where(and(gte(contributions.date, startOfYear), eq(contributions.category, 'VALOR')));

    const incomeSum = await db.select({ sum: sql<number>`sum(${cash.amount})` }).from(cash).where(eq(cash.type, 'INCOME'));
    const expenseSum = await db.select({ sum: sql<number>`sum(${cash.amount})` }).from(cash).where(eq(cash.type, 'EXPENSE'));
    const cashBalance = Number(incomeSum[0]?.sum || 0) - Number(expenseSum[0]?.sum || 0);

    const recent = await db.query.contributions.findMany({
      limit: 5,
      orderBy: [desc(contributions.date), desc(contributions.id)],
      with: { member: true }
    });

    const monthlyDataRaw = await db.select({
      month: sql<string>`to_char(${contributions.date}, 'Mon')`,
      total: sql<number>`sum(${contributions.amount})`
    }).from(contributions).where(eq(contributions.category, 'VALOR')).groupBy(sql`to_char(${contributions.date}, 'Mon')`).limit(6);

    const byTypeDataRaw = await db.select({
      type: contributions.type,
      value: sql<number>`sum(${contributions.amount})`
    }).from(contributions).where(eq(contributions.category, 'VALOR')).groupBy(contributions.type);

    const materialCount = await db.select({
      count: sql<number>`count(*)`
    }).from(contributions).where(eq(contributions.category, 'MATERIAL'));

    const materialByType = await db.select({
      name: contributions.materialDescription,
      value: sql<number>`sum(${sql`CAST(NULLIF(${contributions.quantity}, '') AS INTEGER)`})`
    }).from(contributions)
      .where(eq(contributions.category, 'MATERIAL'))
      .groupBy(contributions.materialDescription);

    return {
      totalMonth: Number(monthlyResult[0]?.sum || 0),
      countMonth: Number(monthlyResult[0]?.count || 0),
      totalYear: Number(yearlyResult[0]?.sum || 0),
      cashBalance,
      recentContributions: recent,
      monthlyData: monthlyDataRaw.map(d => ({ name: d.month, total: Number(d.total) })),
      byTypeData: byTypeDataRaw.map(d => ({ name: d.type, value: Number(d.value) })),
      materialCount: Number(materialCount[0]?.count || 0),
      materialByType: materialByType.map(d => ({ name: d.name || 'Outros', value: Number(d.value) }))
    };
  }

  async getMemberTypes(): Promise<MemberType[]> { return await db.select().from(memberTypes).orderBy(memberTypes.name); }
  async createMemberType(data: any): Promise<MemberType> { const [res] = await db.insert(memberTypes).values(data).returning(); return res; }
  async deleteMemberType(id: number): Promise<void> { await db.delete(memberTypes).where(eq(memberTypes.id, id)); }

  async getPastores(): Promise<Pastor[]> { return await db.select().from(pastores).orderBy(pastores.name); }
  async createPastor(data: any): Promise<Pastor> { const [res] = await db.insert(pastores).values(data).returning(); return res; }
  async deletePastor(id: number): Promise<void> { await db.delete(pastores).where(eq(pastores.id, id)); }

  async getOfficios(): Promise<Officio[]> { return await db.select().from(officios).orderBy(officios.name); }
  async createOfficio(data: any): Promise<Officio> { const [res] = await db.insert(officios).values(data).returning(); return res; }
  async deleteOfficio(id: number): Promise<void> { await db.delete(officios).where(eq(officios.id, id)); }

  async getExpenseTypes(): Promise<ExpenseType[]> { return await db.select().from(expenseTypes).orderBy(expenseTypes.name); }
  async createExpenseType(data: any): Promise<ExpenseType> { const [res] = await db.insert(expenseTypes).values(data).returning(); return res; }
  async deleteExpenseType(id: number): Promise<void> { await db.delete(expenseTypes).where(eq(expenseTypes.id, id)); }

  async getCashTransactions(filters?: { startDate?: string; endDate?: string; type?: string; expenseTypeId?: number }): Promise<any[]> {
    const conditions = [];
    if (filters?.startDate) conditions.push(gte(cash.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(cash.date, filters.endDate));
    if (filters?.type && filters.type !== "all") conditions.push(eq(cash.type, filters.type as any));
    if (filters?.expenseTypeId && filters.expenseTypeId !== 0) conditions.push(eq(cash.expenseTypeId, filters.expenseTypeId));

    return await db.query.cash.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      with: { user: true, expenseType: true },
      orderBy: [desc(cash.date), desc(cash.id)],
    });
  }
  async createCashTransaction(data: InsertCash): Promise<Cash> {
    const [res] = await db.insert(cash).values(data).returning();
    return res;
  }
}

export const storage = new DatabaseStorage();
