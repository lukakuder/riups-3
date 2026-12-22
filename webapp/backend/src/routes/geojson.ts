import { readFileSync } from "node:fs";
import { Router } from "express";

export const geojsonRouter = Router();

const layers: Record<string, string> = {
  countries: readFileSync(new URL("../db/seeding/data/world-countries.geo.json", import.meta.url), "utf8"),
};

geojsonRouter.get("/:layer", (req, res) => {
  const layer = layers[req.params.layer];
  if (!layer) {
    res.status(404).json({ error: "Neznan sloj zemljevida" });
    return;
  }
  res.type("json").set("Cache-Control", "public, max-age=3600").send(layer);
});