import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, pollsTable, optionsTable, ticketsTable, votesTable } from "@workspace/db";
import {
  ListPollsResponse,
  CreatePollBody,
  GetPollParams,
  GetPollResponse,
  DeletePollParams,
  CreateOptionParams,
  CreateOptionBody,
  DeleteOptionParams,
  ListTicketsParams,
  ListTicketsResponse,
  GenerateTicketsParams,
  GenerateTicketsBody,
  GetPollResultsParams,
  GetPollResultsResponse,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function generateTicketCode(): string {
  return randomBytes(5).toString("hex").toUpperCase();
}

router.get("/polls", async (_req, res): Promise<void> => {
  const polls = await db.select().from(pollsTable).orderBy(pollsTable.createdAt);
  res.json(ListPollsResponse.parse(polls));
});

router.post("/polls", async (req, res): Promise<void> => {
  const parsed = CreatePollBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [poll] = await db.insert(pollsTable).values({
    title: parsed.data.title,
    description: parsed.data.description ?? null,
  }).returning();
  res.status(201).json(GetPollResponse.parse({ ...poll, options: [] }));
});

router.get("/polls/:pollId", async (req, res): Promise<void> => {
  const params = GetPollParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, params.data.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, params.data.pollId));
  res.json(GetPollResponse.parse({ ...poll, options }));
});

router.delete("/polls/:pollId", async (req, res): Promise<void> => {
  const params = DeletePollParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [poll] = await db.delete(pollsTable).where(eq(pollsTable.id, params.data.pollId)).returning();
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/polls/:pollId/options", async (req, res): Promise<void> => {
  const params = CreateOptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateOptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, params.data.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  const [option] = await db.insert(optionsTable).values({
    pollId: params.data.pollId,
    text: parsed.data.text,
  }).returning();
  res.status(201).json(option);
});

router.delete("/polls/:pollId/options/:optionId", async (req, res): Promise<void> => {
  const params = DeleteOptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [option] = await db.delete(optionsTable).where(
    eq(optionsTable.id, params.data.optionId)
  ).returning();
  if (!option) {
    res.status(404).json({ error: "Option not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/polls/:pollId/tickets", async (req, res): Promise<void> => {
  const params = ListTicketsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, params.data.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  const tickets = await db.select().from(ticketsTable)
    .where(eq(ticketsTable.pollId, params.data.pollId))
    .orderBy(ticketsTable.createdAt);
  res.json(ListTicketsResponse.parse(tickets));
});

router.post("/polls/:pollId/tickets", async (req, res): Promise<void> => {
  const params = GenerateTicketsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = GenerateTicketsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, params.data.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  const values = Array.from({ length: parsed.data.count }, () => ({
    pollId: params.data.pollId,
    code: generateTicketCode(),
    used: false,
  }));
  const tickets = await db.insert(ticketsTable).values(values).returning();
  res.status(201).json(ListTicketsResponse.parse(tickets));
});

router.get("/polls/:pollId/results", async (req, res): Promise<void> => {
  const params = GetPollResultsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, params.data.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }
  const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, params.data.pollId));

  const results = await Promise.all(
    options.map(async (option) => {
      const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(votesTable)
        .where(eq(votesTable.optionId, option.id));
      return {
        optionId: option.id,
        text: option.text,
        votes: countResult[0]?.count ?? 0,
      };
    })
  );

  const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);

  res.json(GetPollResultsResponse.parse({
    pollId: poll.id,
    title: poll.title,
    totalVotes,
    results,
  }));
});

export default router;
