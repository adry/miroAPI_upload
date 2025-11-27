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

async function createCard(
  miroAccessToken: string,
  boardId: string,
  title: string,
  description: string,
  x: number,
  y: number
): Promise<void> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/cards`;

  await axios.post(
    url,
    {
      data: {
        title,
        description,
      },
      position: { x, y },
    },
    {
      headers: {
        Authorization: `Bearer ${miroAccessToken}`,
        "Content-Type": "application/json",
      },
    }
  );
}

async function createImage(
  miroAccessToken: string,
  boardId: string,
  imageUrl: string,
  x: number,
  y: number
): Promise<void> {
  const url = `${MIRO_API_BASE}/boards/${encodeURIComponent(boardId)}/images`;

  await axios.post(
    url,
    {
      data: { url: imageUrl },
      position: { x, y },
    },
    {
      headers: {
        Authorization: `Bearer ${miroAccessToken}`,
        "Content-Type": "application/json",
      },
    }
  );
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
    errors.push(`Failed to fetch existing board items: ${err?.message ?? "Unknown error"}`);
  }

  const { startX, startY } = computeStartPosition(existingItems, layout);

  // Filter out rows that are completely empty so we don't create empty cards
  const nonEmptyRows = rows.filter((row) =>
    Object.values(row).some(
      (value) => value !== null && value !== undefined && String(value).trim().length > 0
    )
  );

  // Optionally group rows by a chosen hierarchy field (e.g. Category, Division)
  type Group = { key: string; rows: ProductRow[] };
  const groups: Group[] = [];

  if (mapping.groupByField) {
    const map = new Map<string, ProductRow[]>();
    for (const row of nonEmptyRows) {
      const rawKey = row[mapping.groupByField];
      const key =
        rawKey !== null && rawKey !== undefined && String(rawKey).trim().length > 0
          ? String(rawKey).trim()
          : "(No value)";
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(row);
    }
    const sortedKeys = Array.from(map.keys()).sort();
    for (const key of sortedKeys) {
      groups.push({ key, rows: map.get(key)! });
    }
  } else {
    groups.push({ key: "", rows: nonEmptyRows });
  }

  // Lay out groups vertically: each group gets a block of rows with a blank row between groups
  let rowOffset = 0;

  for (const group of groups) {
    let localIndex = 0;

    for (const row of group.rows) {
      const rawTitle = row[mapping.titleField];
      const title = rawTitle !== undefined && rawTitle !== null ? String(rawTitle).trim() : "";
      if (!title) {
        // skip rows with no title
        continue;
      }

      const col = localIndex % layout.itemsPerRow;
      const rowIndex = rowOffset + Math.floor(localIndex / layout.itemsPerRow);

      const x = startX + col * layout.stepX;
      const y = startY + rowIndex * layout.stepY;

      const description = buildDescription(row, mapping);
      const imageUrl = applyImageTemplate(row, mapping);

      try {
        await createCard(miroAccessToken, boardId, title, description, x, y);
        createdCards += 1;

        if (imageUrl) {
          // Place image side-by-side with the card (to the left)
          const imageX = x - layout.stepX / 2;
          const imageY = y;
          await createImage(miroAccessToken, boardId, imageUrl, imageX, imageY);
          createdImages += 1;
        }
      } catch (err: any) {
        errors.push(`Failed to create item for "${title}": ${err?.message ?? "Unknown error"}`);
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


