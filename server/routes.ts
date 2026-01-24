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
  setupAuth(app);

  // === Config ===
  app.get(api.config.memberTypes.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getMemberTypes());
  });
  app.post(api.config.memberTypes.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.status(201).json(await storage.createMemberType(req.body));
  });
  app.delete(api.config.memberTypes.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteMemberType(Number(req.params.id));
    res.sendStatus(200);
  });

  app.get(api.config.pastores.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getPastores());
  });
  app.post(api.config.pastores.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.status(201).json(await storage.createPastor(req.body));
  });
  app.delete(api.config.pastores.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deletePastor(Number(req.params.id));
    res.sendStatus(200);
  });

  app.get(api.config.officios.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getOfficios());
  });
  app.post(api.config.officios.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.status(201).json(await storage.createOfficio(req.body));
  });
  app.delete(api.config.officios.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    await storage.deleteOfficio(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Members ===
  app.get(api.members.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const members = await storage.getMembers();
    res.json(members);
  });

  app.get(api.members.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const member = await storage.getMember(Number(req.params.id));
    if (!member) return res.status(404).json({ message: "Membro não encontrado" });
    res.json(member);
  });

  app.post(api.members.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const input = api.members.create.input.parse(req.body);
      const member = await storage.createMember(input);
      res.status(201).json(member);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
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
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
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
      category: req.query.category as string,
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
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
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

  seedDatabase();
  return httpServer;
}

async function seedDatabase() {
  const admin = await storage.getUserByUsername("admin");
  if (!admin) {
    await storage.createUser({
      username: "admin",
      password: "admin123",
      fullName: "Administrador do Sistema",
      role: "admin"
    });
  }
}
