import type { VercelRequest, VercelResponse } from "@vercel/node";
import { pushItemsToMiro } from "../lib/miroService";
import { MiroBoardItemsRequestBody, MiroBoardItemsResponseBody } from "../lib/types";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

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
}

