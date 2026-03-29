import { Router, type IRouter } from "express";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db, adminsTable } from "@workspace/db";
import { RegisterAdminBody, LoginAdminBody, LoginAdminResponse, GetAuthMeResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, email, password } = parsed.data;

  const [existing] = await db
    .select()
    .from(adminsTable)
    .where(or(eq(adminsTable.email, email), eq(adminsTable.username, username)));

  if (existing) {
    const field = existing.email === email ? "email" : "username";
    res.status(409).json({ error: `An account with that ${field} already exists` });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [admin] = await db
    .insert(adminsTable)
    .values({ username, email, passwordHash })
    .returning();

  req.session.adminId = admin.id;
  await new Promise<void>((resolve, reject) =>
    req.session.save((err) => (err ? reject(err) : resolve()))
  );

  res.status(201).json(LoginAdminResponse.parse({
    id: admin.id,
    username: admin.username,
    email: admin.email,
    createdAt: admin.createdAt,
  }));
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [admin] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.email, email));

  if (!admin) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  req.session.adminId = admin.id;
  await new Promise<void>((resolve, reject) =>
    req.session.save((err) => (err ? reject(err) : resolve()))
  );

  res.json(LoginAdminResponse.parse({
    id: admin.id,
    username: admin.username,
    email: admin.email,
    createdAt: admin.createdAt,
  }));
});

router.post("/auth/logout", (req, res): void => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.sendStatus(204);
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.session.adminId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [admin] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.id, req.session.adminId));

  if (!admin) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session invalid" });
    return;
  }

  res.json(GetAuthMeResponse.parse({
    id: admin.id,
    username: admin.username,
    email: admin.email,
    createdAt: admin.createdAt,
  }));
});

export default router;
