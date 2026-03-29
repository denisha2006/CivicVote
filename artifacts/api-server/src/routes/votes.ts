import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, ticketsTable, optionsTable, votesTable, pollsTable } from "@workspace/db";
import {
  CastVoteBody,
  ValidateTicketBody,
  ValidateTicketResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/vote/validate", async (req, res): Promise<void> => {
  const parsed = ValidateTicketBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ticket] = await db.select().from(ticketsTable).where(
    and(
      eq(ticketsTable.code, parsed.data.ticketCode),
      eq(ticketsTable.pollId, parsed.data.pollId)
    )
  );

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found for this poll" });
    return;
  }

  if (ticket.used) {
    res.status(409).json({ error: "This ticket has already been used" });
    return;
  }

  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, ticket.pollId));
  if (!poll) {
    res.status(404).json({ error: "Poll not found" });
    return;
  }

  const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, poll.id));

  res.json(ValidateTicketResponse.parse({
    ticketId: ticket.id,
    pollId: ticket.pollId,
    poll: { ...poll, options },
  }));
});

router.post("/vote", async (req, res): Promise<void> => {
  const parsed = CastVoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [option] = await db.select().from(optionsTable).where(eq(optionsTable.id, parsed.data.optionId));
  if (!option) {
    res.status(404).json({ error: "Option not found" });
    return;
  }

  const [ticket] = await db.select().from(ticketsTable).where(
    and(
      eq(ticketsTable.code, parsed.data.ticketCode),
      eq(ticketsTable.pollId, option.pollId)
    )
  );

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" });
    return;
  }

  if (ticket.used) {
    res.status(409).json({ error: "This ticket has already been used" });
    return;
  }

  await db.insert(votesTable).values({
    optionId: parsed.data.optionId,
    ticketId: ticket.id,
  });

  await db.update(ticketsTable)
    .set({ used: true })
    .where(eq(ticketsTable.id, ticket.id));

  res.status(201).json({ success: true, message: "Vote recorded successfully" });
});

export default router;
