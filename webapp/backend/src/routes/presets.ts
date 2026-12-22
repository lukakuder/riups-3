import {Router} from "express";
import {db} from "../db/index.js";
import {presets, presetCategories, categories} from "../db/schema.js";
import { eq, ilike, inArray, or } from "drizzle-orm";


const PRESETS_LIMIT = 5;

export const presetsRouter = Router();

presetsRouter.get("/", async (req, res) => {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;

    const presetRows = await db
        .select()
        .from(presets)
        .where(
            search
                ? or(ilike(presets.name, `%${search}%`), ilike(presets.description, `%${search}%`))
                : eq(presets.shownByDefault, true),
        ).orderBy(presets.name)
        .limit(PRESETS_LIMIT);
    if (presetRows.length === 0) {
        res.json([]);
        return;
    }
    const links = await db
        .select({ presetId: presetCategories.presetId, id: categories.id, kind: categories.kind })
        .from(presetCategories)
        .innerJoin(categories, eq(presetCategories.categoryId, categories.id))
        .where(inArray(presetCategories.presetId, presetRows.map(({ id }) => id)));

    res.json(
        presetRows.map((preset) => ({
            ...preset,
            categories: links.filter((l) => l.presetId === preset.id).map(({ id, kind }) => ({ id, kind })),
        })),
    );
});

