import type { VercelRequest, VercelResponse } from "@vercel/node";
import axios from "axios";
import { ProductRow } from "./lib/types";

interface FetchCsvRequestBody {
  apiUrl: string;
  brandId: string;
  apiKey: string;
}

// Parse CSV string into rows and columns
// Handles quoted fields, escaped quotes, and commas within quotes
function parseCSV(csvText: string): { rows: ProductRow[]; columns: string[] } {
  const lines = csvText.split("\n").filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { rows: [], columns: [] };
  }

  // Helper function to parse a CSV line respecting quoted fields
  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          current += '"';
          i++; // Skip next quote
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        // Field separator
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }

    // Add the last field
    result.push(current.trim());
    return result;
  }

  // Parse header row
  const headerLine = lines[0];
  const columns = parseCSVLine(headerLine).map((col) => col.replace(/^"|"$/g, ""));

  // Parse data rows
  const rows: ProductRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const values = parseCSVLine(line).map((val) => {
      const cleaned = val.replace(/^"|"$/g, "");
      return cleaned.length > 0 ? cleaned : null;
    });

    const row: ProductRow = {};
    columns.forEach((col, index) => {
      const value = values[index];
      row[col] = value !== null && value !== undefined && value.trim().length > 0 ? value.trim() : null;
    });

    // Filter out completely empty rows
    const hasData = Object.values(row).some(
      (value) => value !== null && value !== undefined && String(value).trim().length > 0
    );

    if (hasData) {
      rows.push(row);
    }
  }

  return { rows, columns };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const body = req.body as FetchCsvRequestBody;

  if (!body.apiUrl || !body.brandId || !body.apiKey) {
    return res.status(400).json({ message: "apiUrl, brandId, and apiKey are required." });
  }

  try {
    // Fetch CSV data from the external API
    // Support multiple authentication methods: headers, query params, or both
    const headers: Record<string, string> = {
      Accept: "text/csv, text/plain, */*",
    };

    // Add API key as header (common pattern)
    if (body.apiKey) {
      headers["X-API-Key"] = body.apiKey;
      headers["Authorization"] = `Bearer ${body.apiKey}`;
    }

    // Add brand ID as header
    if (body.brandId) {
      headers["X-Brand-ID"] = body.brandId;
    }

    const params: Record<string, string> = {};
    // Also include brandId as query param (some APIs prefer this)
    if (body.brandId) {
      params.brandId = body.brandId;
    }

    const response = await axios.get(body.apiUrl, {
      headers,
      params: Object.keys(params).length > 0 ? params : undefined,
      timeout: 30000, // 30 second timeout
      responseType: "text", // Ensure we get text, not JSON
    });

    const csvText = response.data;
    if (typeof csvText !== "string") {
      return res.status(400).json({ message: "API did not return CSV text data." });
    }

    const { rows, columns } = parseCSV(csvText);

    if (rows.length === 0) {
      return res.status(400).json({ message: "No data rows found in CSV." });
    }

    return res.status(200).json({ rows, columns });
  } catch (err: any) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status ?? 500;
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to fetch data from external API";
      return res.status(status).json({ message, error: err.message });
    }

    return res.status(500).json({
      message: "Failed to fetch CSV data.",
      error: err?.message ?? "Unknown error",
    });
  }
}

