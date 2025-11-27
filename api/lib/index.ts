import express from "express";
import cors from "cors";
import { MiroBoardItemsRequestBody, MiroBoardItemsResponseBody } from "./types";
import { pushItemsToMiro } from "./miroService";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/miro/board-items", async (req, res) => {
  const body = req.body as MiroBoardItemsRequestBody;

  if (!body.miroAccessToken || !body.boardId) {
    return res.status(400).json({ message: "miroAccessToken and boardId are required." });
  }

  if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ message: "No items provided." });
  }

  if (!body.mapping || !body.mapping.titleField) {
    return res.status(400).json({ message: "mapping.titleField is required." });
  }

  const layout = body.layout ?? {
    itemsPerRow: 5,
    stepX: 350,
    stepY: 350,
    paddingX: 400,
    paddingY: 200,
  };

  try {
    const result: MiroBoardItemsResponseBody = await pushItemsToMiro(
      body.miroAccessToken,
      body.boardId,
      body.items,
      body.mapping,
      layout
    );

    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({
      message: "Failed to push items to Miro.",
      error: err?.message ?? "Unknown error",
    });
  }
});

app.listen(PORT, () => {
  // Intentionally avoid logging any secrets like tokens
  console.log(`Backend listening on http://localhost:${PORT}`);
});



