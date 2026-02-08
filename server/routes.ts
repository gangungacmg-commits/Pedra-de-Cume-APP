import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertMemberSchema, insertContributionSchema, insertCashSchema, insertUserSchema, type User } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  // Helper for role checking
  const checkRole = (roles: string[]) => (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (!roles.includes((req.user as User).role)) return res.status(403).send({ message: "Acesso negado" });
    next();
  };

  // === Config ===
  app.get(api.config.memberTypes.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getMemberTypes());
  });
  app.post(api.config.memberTypes.create.path, checkRole(["admin"]), async (req, res) => {
    res.status(201).json(await storage.createMemberType(req.body));
  });
  app.delete(api.config.memberTypes.delete.path, checkRole(["admin"]), async (req, res) => {
    await storage.deleteMemberType(Number(req.params.id));
    res.sendStatus(200);
  });

  app.get(api.config.pastores.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getPastores());
  });
  app.post(api.config.pastores.create.path, checkRole(["admin"]), async (req, res) => {
    res.status(201).json(await storage.createPastor(req.body));
  });
  app.delete(api.config.pastores.delete.path, checkRole(["admin"]), async (req, res) => {
    await storage.deletePastor(Number(req.params.id));
    res.sendStatus(200);
  });

  app.get(api.config.officios.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getOfficios());
  });
  app.post(api.config.officios.create.path, checkRole(["admin"]), async (req, res) => {
    res.status(201).json(await storage.createOfficio(req.body));
  });
  app.delete(api.config.officios.delete.path, checkRole(["admin"]), async (req, res) => {
    await storage.deleteOfficio(Number(req.params.id));
    res.sendStatus(200);
  });

  app.get("/api/config/expense-types", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    res.json(await storage.getExpenseTypes());
  });
  app.post("/api/config/expense-types", checkRole(["admin", "tesouraria"]), async (req, res) => {
    res.status(201).json(await storage.createExpenseType(req.body));
  });
  app.delete("/api/config/expense-types/:id", checkRole(["admin"]), async (req, res) => {
    await storage.deleteExpenseType(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Users ===
  app.get("/api/users", checkRole(["admin"]), async (req, res) => {
    res.json(await storage.getUsers());
  });
  app.post("/api/users", checkRole(["admin"]), async (req, res) => {
    try {
      const input = insertUserSchema.parse(req.body);
      res.status(201).json(await storage.createUser(input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });
  app.put("/api/users/:id", checkRole(["admin"]), async (req, res) => {
    try {
      const input = insertUserSchema.partial().parse(req.body);
      res.json(await storage.updateUser(Number(req.params.id), input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });
  app.delete("/api/users/:id", checkRole(["admin"]), async (req, res) => {
    await storage.deleteUser(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Members ===
  app.get(api.members.list.path, checkRole(["admin", "secretaria", "viewer"]), async (req, res) => {
    const members = await storage.getMembers();
    res.json(members);
  });

  app.get(api.members.get.path, checkRole(["admin", "secretaria", "viewer"]), async (req, res) => {
    const member = await storage.getMember(Number(req.params.id));
    if (!member) return res.status(404).json({ message: "Membro não encontrado" });
    res.json(member);
  });

  app.post(api.members.create.path, checkRole(["admin", "secretaria"]), async (req, res) => {
    try {
      const input = insertMemberSchema.parse(req.body);
      const member = await storage.createMember(input);
      res.status(201).json(member);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.members.update.path, checkRole(["admin", "secretaria"]), async (req, res) => {
    try {
      const input = insertMemberSchema.partial().parse(req.body);
      const member = await storage.updateMember(Number(req.params.id), input);
      res.json(member);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.delete(api.members.delete.path, checkRole(["admin"]), async (req, res) => {
    await storage.deleteMember(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Contributions ===
  app.get(api.contributions.list.path, checkRole(["admin", "tesouraria", "viewer"]), async (req, res) => {
    const filters = {
      memberId: req.query.memberId ? Number(req.query.memberId) : undefined,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      category: req.query.category as string,
    };
    const contributions = await storage.getContributions(filters);
    res.json(contributions);
  });

  app.post(api.contributions.create.path, checkRole(["admin", "tesouraria"]), async (req, res) => {
    try {
      const input = insertContributionSchema.parse(req.body);
      const contribution = await storage.createContribution(input);
      res.status(201).json(contribution);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.delete(api.contributions.delete.path, checkRole(["admin"]), async (req, res) => {
    await storage.deleteContribution(Number(req.params.id));
    res.sendStatus(200);
  });

  // === Cash ===
  app.get("/api/cash", checkRole(["admin", "tesouraria", "viewer"]), async (req, res) => {
    const filters = {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      type: req.query.type as string,
      expenseTypeId: req.query.expenseTypeId ? Number(req.query.expenseTypeId) : undefined,
    };
    res.json(await storage.getCashTransactions(filters));
  });

  app.post("/api/cash", checkRole(["admin", "tesouraria"]), async (req, res) => {
    try {
      console.log("Corpo da requisição recebido:", req.body);
      
      // Garantir que amount seja um número inteiro (centavos)
      const amount = Math.round(Number(req.body.amount));
      
      const data = {
        ...req.body,
        amount,
        userId: (req.user as User).id
      };
      
      const input = insertCashSchema.parse(data);
      const transaction = await storage.createCashTransaction(input);
      console.log("Transação salva com sucesso:", transaction);
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        console.error("Erro de validação Zod:", err.errors);
        return res.status(400).json({ 
          message: "Erro de validação: " + err.errors.map(e => `${e.path}: ${e.message}`).join(", ") 
        });
      }
      console.error("Erro ao criar transação de caixa:", err);
      res.status(500).json({ message: "Erro interno ao salvar transação: " + (err instanceof Error ? err.message : String(err)) });
    }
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
