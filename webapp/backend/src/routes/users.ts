import { and, count, eq, ilike, ne } from "drizzle-orm";
import { Router } from "express";
import { requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { challengeQuestions, challenges, follows, users } from "../db/schema.js";

const SEARCH_LIMIT = 10;
const MIN_SEARCH_LENGTH = 2;

export const usersRouter = Router();
usersRouter.use(requireAuth);

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUserId(id: string) {
  return UUID_PATTERN.test(id);
};

const followerCount = db.$count(follows, eq(follows.followedId, users.id));

const getFollowedIds = async (userId: string) => {
  const rows = await db
    .select({ id: follows.followedId })
    .from(follows)
    .where(eq(follows.followerId, userId));
  return new Set(rows.map((row) => row.id));
};

usersRouter.get("/following", async (_req, res) => {
  const followed = await db
    .select({ id: users.id, username: users.username, followers: followerCount })
    .from(follows)
    .innerJoin(users, eq(follows.followedId, users.id))
    .where(eq(follows.followerId, res.locals.userId))
    .orderBy(users.username);

  res.json(followed);
});

usersRouter.get("/search", async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < MIN_SEARCH_LENGTH) {
    res.json([]);
    return;
  }
  const people = await db
    .select({ id: users.id, username: users.username, followers: followerCount })
    .from(users)
    .where(and(
      ilike(users.username, `%${query}%`),
      ne(users.id, res.locals.userId), // sebe ne šteje
    ))
    .orderBy(users.username)
    .limit(SEARCH_LIMIT);

  // vsakemu dodamo če mu že sledimo
  const followedIds = await getFollowedIds(res.locals.userId);
  res.json(people.map((user) => ({ ...user, isFollowing: followedIds.has(user.id) })));
});

usersRouter.get("/:id/challenges", async (req, res) => {
  const followedId = req.params.id;
  if (!isValidUserId(followedId)) {
    res.status(400).json({ error: "Neveljaven uporabnik" });
    return;
  }
  const [following] = await db
    .select({ id: follows.followedId })
    .from(follows)
    .where(and(eq(follows.followerId, res.locals.userId), eq(follows.followedId, followedId)))
    .limit(1);
  if (!following) {
    res.status(403).json({ error: "Za ogled izzivov moraš slediti temu uporabniku" });
    return;
  }

  const rows = await db
    .select({
      id: challenges.id,
      title: challenges.title,
      description: challenges.description,
      isPublic: challenges.isPublic,
      createdAt: challenges.createdAt,
      updatedAt: challenges.updatedAt,
      questionCount: count(challengeQuestions.id),
    })
    .from(challenges)
    .leftJoin(challengeQuestions, eq(challengeQuestions.challengeId, challenges.id))
    .where(and(eq(challenges.ownerId, followedId), eq(challenges.isPublic, true)))
    .groupBy(challenges.id)
    .orderBy(challenges.updatedAt);
  res.json(rows);
});

usersRouter.get("/:id/preferences", async (req, res) => {
  const userId = req.params.id;
  if (!isValidUserId(userId)) {
    res.status(400).json({ error: "Neveljaven uporabnik" });
    return;
  }
  if (userId !== res.locals.userId) {
    res.status(403).json({ error: "Ni dovoljeno" });
    return;
  }
  const [user] = await db.select({ theme: users.theme }).from(users).where(eq(users.id, userId));
  if (!user) {
    res.status(404).json({ error: "Uporabnik ne obstaja" });
    return;
  }
  res.json({ theme: user.theme });
});

usersRouter.delete("/:id/follow", async (req, res) => {
  const followedId = req.params.id;
  if (!isValidUserId(followedId)) {
    res.status(400).json({ error: "Neveljaven uporabnik" });
    return;
  }

  await db
    .delete(follows)
    .where(and(
      eq(follows.followerId, res.locals.userId),
      eq(follows.followedId, followedId),
    ));

  res.json({ isFollowing: false });
});

usersRouter.post("/:id/follow", async (req, res) => {
  const followedId = req.params.id;
  if (!isValidUserId(followedId) || followedId === res.locals.userId) {
    res.status(400).json({ error: "Temu uporabniku ne moreš slediti" });
    return;
  }
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, followedId));
  if (!user) {
    res.status(404).json({ error: "Uporabnik ne obstaja" });
    return;
  }
  await db
    .insert(follows)
    .values({ followerId: res.locals.userId, followedId })
    .onConflictDoNothing();

  res.json({ isFollowing: true });
});

usersRouter.patch("/:id/preferences", async (req, res) => {
  const userId = req.params.id;
  if (!isValidUserId(userId)) {
    res.status(400).json({ error: "Neveljaven uporabnik" });
    return;
  }
  if (userId !== res.locals.userId) {
    res.status(403).json({ error: "Ni dovoljeno" });
    return;
  }
  const { theme } = req.body;
  if (theme !== "system" && theme !== "light" && theme !== "dark") {
    res.status(400).json({ error: "Neveljavna tema" });
    return;
  }

  await db
    .update(users)
    .set({ theme })
    .where(eq(users.id, userId));

  res.json({ theme });
});