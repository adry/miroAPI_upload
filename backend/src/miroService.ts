import axios from "axios";
import { FieldMapping, LayoutConfig, MiroBoardItemsResponseBody, ProductRow } from "./types";

const MIRO_API_BASE = "https://api.miro.com/v2";

interface MiroItem {
  id: string;
  position?: {
    x: number;
    y: number;
  };
  geometry?: {
    width?: number;
    height?: number;
  };
}

interface MiroItemsResponse {
  data: MiroItem[];
}

function formatAxiosError(context: string, err: unknown): string {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const statusText = err.response?.statusText;
    const data = err.response?.data;
    const dataString =
      typeof data === "string" ? data : data ? JSON.stringify(data) : "no response body";
    return `${context} (status ${status ?? "unknown"} ${statusText ?? ""}): ${dataString}`;
  }
  return `${context}: ${(err as any)?.message ?? "Unknown error"}`;
}

function buildDescription(row: ProductRow, mapping: FieldMapping): string {
  const subtitleParts = mapping.subtitleFields
    .map((field) => row[field])
    .filter((v) => v !== null && v !== undefined && String(v).trim().length > 0)
    .map((v) => String(v).trim());

  const descriptionLines = mapping.descriptionFields
    .map((field) => {
      const value = row[field];
      return value !== null && value !== undefined ? String(value).trim() : "";
    })
    .filter((line) => line.length > 0);

  const lines: string[] = [];
  if (subtitleParts.length > 0) {
    lines.push(subtitleParts.join(" – "));
  }
  lines.push(...descriptionLines);

  return lines.join("\n");
}

function applyImageTemplate(row: ProductRow, mapping: FieldMapping): string | null {
  const { imageField, imageUrlTemplate } = mapping;
  if (!imageField) return null;

  const rawValue = row[imageField];
  if (!rawValue) return null;
  const filename = String(rawValue).trim();
  if (!filename) return null;

  // If user provided a template, use it with {{COLUMN_NAME}} placeholders
  if (imageUrlTemplate && imageUrlTemplate.includes("{{")) {
    return imageUrlTemplate.replace(/{{\s*([^}]+)\s*}}/g, (_, col: string) => {
      const value = row[col];
      return value !== undefined && value !== null ? String(value) : "";
    });
  }

  // Otherwise assume the cell already contains a full URL
  return filename;
}

async function fetchExistingItems(miroAccessToken: string, boardId: string): Promise<MiroItem[]> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/items`;

  const response = await axios.get<MiroItemsResponse>(url, {
    headers: {
      Authorization: `Bearer ${miroAccessToken}`,
      Accept: "application/json",
    },
  });

  return response.data.data ?? [];
}

function computeStartPosition(items: MiroItem[], layout: LayoutConfig): { startX: number; startY: number } {
  let maxX = 0;
  for (const item of items) {
    const x = item.position?.x ?? 0;
    const width = item.geometry?.width ?? 0;
    const rightEdge = width ? x + width / 2 : x;
    if (rightEdge > maxX) {
      maxX = rightEdge;
    }
  }

  const startX = maxX + layout.paddingX;
  const startY = layout.paddingY;
  return { startX, startY };
}

// These constants keep frames and their content visually consistent.
// Use a portrait / vertical rectangle frame. Height is computed per item,
// but FRAME_HEIGHT is used as a baseline for spacing between frames.
const FRAME_WIDTH = 420;
const FRAME_HEIGHT = 820;
const IMAGE_WIDTH = 360;
const IMAGE_HEIGHT = 360; // approximate; Miro preserves aspect ratio

async function createImage(
  miroAccessToken: string,
  boardId: string,
  imageUrl: string,
  x: number,
  y: number
): Promise<string> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/images`;

  const response = await axios.post(
    url,
    {
      data: {
        url: imageUrl,
      },
      position: { x, y },
      geometry: {
        width: IMAGE_WIDTH,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${miroAccessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return (response.data as { id: string }).id;
}

async function createFrame(
  miroAccessToken: string,
  boardId: string,
  title: string,
  x: number,
  y: number,
  height: number
): Promise<string> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/frames`;

  const response = await axios.post(
    url,
    {
      data: {
        title,
      },
      position: { x, y },
      geometry: {
        width: FRAME_WIDTH,
        height,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${miroAccessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  // Return the created frame id so we can attach children to it
  return (response.data as { id: string }).id;
}

async function createText(
  miroAccessToken: string,
  boardId: string,
  content: string,
  x: number,
  y: number
): Promise<string> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/texts`;

  const response = await axios.post(
    url,
    {
      data: {
        content,
      },
      position: { x, y },
      geometry: {
        width: FRAME_WIDTH - 60,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${miroAccessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return (response.data as { id: string }).id;
}

export async function pushItemsToMiro(
  miroAccessToken: string,
  boardId: string,
  rows: ProductRow[],
  mapping: FieldMapping,
  layout: LayoutConfig
): Promise<MiroBoardItemsResponseBody> {
  const errors: string[] = [];
  let createdCards = 0;
  let createdImages = 0;

  // 1. Fetch existing items to compute a safe starting area
  let existingItems: MiroItem[] = [];
  try {
    existingItems = await fetchExistingItems(miroAccessToken, boardId);
  } catch (err: any) {
    errors.push(formatAxiosError("Failed to fetch existing board items", err));
  }

  const { startX, startY } = computeStartPosition(existingItems, layout);

  // Ensure frames do not overlap by enforcing a minimum step based on frame size plus margins
  const MARGIN_X = 80;
  const MARGIN_Y = 80;
  const effectiveStepX = Math.max(layout.stepX, FRAME_WIDTH + MARGIN_X);
  const effectiveStepY = Math.max(layout.stepY, FRAME_HEIGHT + MARGIN_Y);

  // Filter out rows that are completely empty so we don't create empty cards
  const nonEmptyRows = rows.filter((row) =>
    Object.values(row).some(
      (value) => value !== null && value !== undefined && String(value).trim().length > 0
    )
  );

  // Optionally group rows by up to three hierarchy fields (e.g. Division, Product Type, Season)
  type GroupBlock = { keyPath: string[]; rows: ProductRow[] };

  const groupFields = [
    mapping.groupByField,
    mapping.secondaryGroupByField,
    mapping.tertiaryGroupByField,
  ].filter((f): f is string => Boolean(f));

  function buildGroups(
    rowsToGroup: ProductRow[],
    fields: string[],
    depth: number,
    parentKeyPath: string[]
  ): GroupBlock[] {
    if (depth >= fields.length || rowsToGroup.length === 0) {
      return [{ keyPath: parentKeyPath, rows: rowsToGroup }];
    }

    const field = fields[depth];
    const map = new Map<string, ProductRow[]>();

    for (const row of rowsToGroup) {
      const rawKey = row[field];
      const key =
        rawKey !== null && rawKey !== undefined && String(rawKey).trim().length > 0
          ? String(rawKey).trim()
          : "(No value)";
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(row);
    }

    const blocks: GroupBlock[] = [];
    const sortedKeys = Array.from(map.keys()).sort();
    for (const key of sortedKeys) {
      const childBlocks = buildGroups(map.get(key)!, fields, depth + 1, [...parentKeyPath, key]);
      blocks.push(...childBlocks);
    }

    return blocks;
  }

  const groupBlocks: GroupBlock[] = groupFields.length
    ? buildGroups(nonEmptyRows, groupFields, 0, [])
    : [{ keyPath: [], rows: nonEmptyRows }];

  // Lay out groups vertically: each (possibly nested) group block gets a chunk of rows
  let rowOffset = 0;

  for (const group of groupBlocks) {
    let localIndex = 0;

    for (const row of group.rows) {
      const rawTitle = row[mapping.titleField];
      const title = rawTitle !== undefined && rawTitle !== null ? String(rawTitle).trim() : "";
      if (!title) {
        // skip rows with no title
        continue;
      }

      // Build a frame title: Product Name + Article Number (if available)
      const articleNumber =
        row["Article Number"] !== null &&
        row["Article Number"] !== undefined &&
        String(row["Article Number"]).trim().length > 0
          ? String(row["Article Number"]).trim()
          : "";
      const frameTitle = articleNumber ? `${title} – ${articleNumber}` : title;

      const col = localIndex % layout.itemsPerRow;
      const rowIndex = rowOffset + Math.floor(localIndex / layout.itemsPerRow);

      const x = startX + col * effectiveStepX;
      const y = startY + rowIndex * effectiveStepY;

      const imageUrl = applyImageTemplate(row, mapping);

      try {
        // Build multi-line text content: first line title, then each selected field on its own line.
        const textLines: string[] = [];
        textLines.push(title);

        for (const field of mapping.subtitleFields) {
          const v = row[field];
          const s = v !== null && v !== undefined ? String(v).trim() : "";
          if (s) textLines.push(s);
        }
        for (const field of mapping.descriptionFields) {
          const v = row[field];
          const s = v !== null && v !== undefined ? String(v).trim() : "";
          if (s) textLines.push(s);
        }

        const visibleTextLines = textLines.filter((line) => line.trim().length > 0);
        const numTextLines = visibleTextLines.length || 1;

        const LINE_HEIGHT = 28;
        const TOP_PADDING = 60;
        const BETWEEN_IMAGE_TEXT = 40;
        const BOTTOM_PADDING = 60;

        const hasImage = Boolean(imageUrl);
        const textBlockHeight = numTextLines * LINE_HEIGHT;
        const frameHeight =
          TOP_PADDING +
          (hasImage ? IMAGE_HEIGHT : 0) +
          (hasImage ? BETWEEN_IMAGE_TEXT : 0) +
          textBlockHeight +
          BOTTOM_PADDING;

        // Create a frame that represents the product card
        await createFrame(miroAccessToken, boardId, frameTitle, x, y, frameHeight);
        createdCards += 1;

        // Compute positions relative to the frame's center so content stays inside the frame
        const frameTopY = y - frameHeight / 2;

        // Create image above the text block if available, centered horizontally
        let imageId: string | null = null;
        if (imageUrl) {
          const imageX = x;
          const imageY = frameTopY + TOP_PADDING + IMAGE_HEIGHT / 2;
          imageId = await createImage(miroAccessToken, boardId, imageUrl, imageX, imageY);
          createdImages += 1;
        }

        // Create text block below the image (or near top if no image)
        const textTopY =
          frameTopY +
          TOP_PADDING +
          (hasImage ? IMAGE_HEIGHT + BETWEEN_IMAGE_TEXT : 0);
        const textCenterY = textTopY + textBlockHeight / 2;
        // Join with HTML line breaks to ensure each field appears on its own line in Miro
        const textContent = visibleTextLines.join("<br/>");
        const textY = textCenterY;
        const textId = await createText(miroAccessToken, boardId, textContent, x, textY);

        // NOTE: Miro's public REST API does not support creating groups via POST,
        // so we cannot programmatically group image and text. They are positioned
        // tightly together so they behave as a visual unit, but grouping must be
        // done manually in the UI if needed.
      } catch (err: any) {
        errors.push(formatAxiosError(`Failed to create product card for "${title}"`, err));
      }

      localIndex += 1;
    }

    const placedInGroup = localIndex;
    if (placedInGroup > 0) {
      const rowsUsed = Math.ceil(placedInGroup / layout.itemsPerRow);
      rowOffset += rowsUsed + 1; // add one blank row as visual separation between groups
    }
  }

  return { createdCards, createdImages, errors };
}

