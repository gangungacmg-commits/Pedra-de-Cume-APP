import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Passport Auth
  setupAuth(app);

  // === Members ===
  app.get(api.members.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const members = await storage.getMembers();
    res.json(members);
  });

  app.get(api.members.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const member = await storage.getMember(Number(req.params.id));
    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  });

  app.post(api.members.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.members.create.input.parse(req.body);
      const member = await storage.createMember(input);
      res.status(201).json(member);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.members.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.members.update.input.parse(req.body);
      const member = await storage.updateMember(Number(req.params.id), input);
      res.json(member);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.members.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteMember(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Contributions ===
  app.get(api.contributions.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const filters = {
      memberId: req.query.memberId ? Number(req.query.memberId) : undefined,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
    };
    const contributions = await storage.getContributions(filters);
    res.json(contributions);
  });

  app.post(api.contributions.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.contributions.create.input.parse(req.body);
      const contribution = await storage.createContribution(input);
      res.status(201).json(contribution);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.contributions.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteContribution(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Stats ===
  app.get(api.stats.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // Seed data
  seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  // Check if we have users, if not create default admin
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    console.log("Seeding admin user...");
    await storage.createUser({
      username: "admin",
      password: "admin123", // In a real app this would be hashed
      fullName: "System Administrator",
      role: "admin"
    });
  }

  // Check if members exist
  const members = await storage.getMembers();
  if (members.length === 0) {
    console.log("Seeding members and contributions...");
    const m1 = await storage.createMember({ fullName: "João Silva", phone: "123456789", address: "Rua A", department: "Music", memberType: "member" });
    const m2 = await storage.createMember({ fullName: "Maria Santos", phone: "987654321", address: "Rua B", department: "Youth", memberType: "member" });
    
    // Seed contributions
    await storage.createContribution({ memberId: m1.id, amount: 10000, date: new Date().toISOString().split('T')[0], type: "tithe", notes: "January Tithe" });
    await storage.createContribution({ memberId: m2.id, amount: 5000, date: new Date().toISOString().split('T')[0], type: "offering", notes: "Sunday Offering" });
  }
}
