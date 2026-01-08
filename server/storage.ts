import { db } from "./db";
import {
  users, members, contributions,
  type User, type InsertUser,
  type Member, type InsertMember,
  type Contribution, type InsertContribution,
  type DashboardStats
} from "@shared/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Members
  getMembers(): Promise<Member[]>;
  getMember(id: number): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: number, member: Partial<InsertMember>): Promise<Member>;
  deleteMember(id: number): Promise<void>;

  // Contributions
  getContributions(filters?: { memberId?: number; startDate?: string; endDate?: string }): Promise<(Contribution & { member: Member | null })[]>;
  createContribution(contribution: InsertContribution): Promise<Contribution>;
  deleteContribution(id: number): Promise<void>;

  // Stats
  getDashboardStats(): Promise<DashboardStats>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Members
  async getMembers(): Promise<Member[]> {
    return await db.select().from(members).orderBy(members.fullName);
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
    const [updated] = await db.update(members)
      .set(updates)
      .where(eq(members.id, id))
      .returning();
    return updated;
  }

  async deleteMember(id: number): Promise<void> {
    // Ideally soft delete, but for simplicity:
    await db.delete(members).where(eq(members.id, id));
  }

  // Contributions
  async getContributions(filters?: { memberId?: number; startDate?: string; endDate?: string }): Promise<(Contribution & { member: Member | null })[]> {
    const conditions = [];
    if (filters?.memberId) conditions.push(eq(contributions.memberId, filters.memberId));
    if (filters?.startDate) conditions.push(gte(contributions.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(contributions.date, filters.endDate));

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

  // Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
    const today = now.toISOString().split('T')[0];

    // Current Month Total
    const monthlyResult = await db.select({
      sum: sql<number>`sum(${contributions.amount})`,
      count: sql<number>`count(*)`
    })
    .from(contributions)
    .where(gte(contributions.date, startOfMonth));

    // Yearly Total
    const yearlyResult = await db.select({
      sum: sql<number>`sum(${contributions.amount})`
    })
    .from(contributions)
    .where(gte(contributions.date, startOfYear));

    // Recent
    const recent = await db.query.contributions.findMany({
      limit: 5,
      orderBy: [desc(contributions.date), desc(contributions.id)],
      with: { member: true }
    });

    // Monthly Data (Last 6 months)
    // Simplified for MVP: just getting raw data and grouping in JS if needed, or simple SQL grouping
    // Using a simple aggregation for now.
    const monthlyDataRaw = await db.select({
      month: sql<string>`to_char(${contributions.date}, 'Mon')`,
      total: sql<number>`sum(${contributions.amount})`
    })
    .from(contributions)
    .groupBy(sql`to_char(${contributions.date}, 'Mon')`)
    .limit(6);

    // By Type
    const byTypeDataRaw = await db.select({
      type: contributions.type,
      value: sql<number>`sum(${contributions.amount})`
    })
    .from(contributions)
    .groupBy(contributions.type);

    return {
      totalMonth: Number(monthlyResult[0]?.sum || 0),
      countMonth: Number(monthlyResult[0]?.count || 0),
      totalYear: Number(yearlyResult[0]?.sum || 0),
      recentContributions: recent,
      monthlyData: monthlyDataRaw.map(d => ({ name: d.month, total: Number(d.total) })),
      byTypeData: byTypeDataRaw.map(d => ({ name: d.type, value: Number(d.value) }))
    };
  }
}

export const storage = new DatabaseStorage();
