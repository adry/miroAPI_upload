## PLM Excel → Miro Cards Bridge

Simple local web app that takes an Excel export from your fashion PLM, lets you map fields, and pushes them as neatly laid-out cards (and optional images) onto a Miro board.

Everything is in-memory; there is no database or auth layer.

---

### Project structure

- **backend**: Node.js + TypeScript + Express API that talks to the Miro REST API.
- **frontend**: React + TypeScript (Vite) UI for Excel upload, field mapping, and triggering the push.

---

### Prerequisites

- Node.js 18+ and npm
- A Miro personal access token and a board ID

---

### Install dependencies

From the project root:

```bash
cd "backend"
npm install

cd "../frontend"
npm install
```

---

### Run the backend (Express API)

From the `backend` folder:

```bash
cd "backend"
npm run dev
```

- Server listens on `http://localhost:4000`.
- Main endpoint: `POST /api/miro/board-items`
  - Reads your Miro token + board ID from the request body.
  - Fetches existing items on the board to compute a safe grid origin to the right of existing content.
  - Creates one card (and optional image) per product row using the provided field mapping and layout config.

---

### Run the frontend (Vite React app)

In a second terminal, from the `frontend` folder:

```bash
cd "frontend"
npm run dev
```

Then open the URL printed by Vite (usually `http://localhost:5173`).

The Vite dev server proxies `/api/*` calls to `http://localhost:4000`, so no extra configuration is needed.

---

### Frontend flow

1. **Import Excel**
   - Use the file input to upload a `.xlsx` file exported from your PLM.
   - The frontend uses `xlsx` (SheetJS) to:
     - Read the first sheet.
     - Treat the first row as column headers.
     - Convert the remaining rows into `ProductRow = Record<string, string | number | null>`.
   - The UI shows:
     - Number of rows loaded.
     - A preview table of the first 5 rows.

2. **Field selection**
   - Choose the **Title field** (required) from a dropdown of column names.
   - Choose **Subtitle fields** (multi-select): joined as a single line using `–`.
   - Choose **Description fields** (multi-select): each becomes its own line in the description.
   - Optional **Image field**:
     - Column value can be a full image URL or a filename.
   - Optional **Image URL template**:
     - Use placeholders like `https://mycdn.com/products/{{Image filename}}`.
     - Any `{{COLUMN_NAME}}` is replaced with the corresponding cell value when building the URL.

3. **Miro credentials & layout**
   - Provide:
     - **Miro Access Token**
     - **Miro Board ID**
   - Configure layout:
     - `Items per row` (default 5)
     - `Horizontal spacing` (`stepX`, default 350)
     - `Vertical spacing` (`stepY`, default 350)
     - `Padding X` from existing content (default 400)
     - `Padding Y` from top (default 200)

4. **Push to Miro**
   - Click **“Push to Miro”**.
   - The frontend validates:
     - Excel data is loaded.
     - Title field is selected.
     - Miro token and board ID are present.
   - It then calls `POST /api/miro/board-items` with:
     - `miroAccessToken`, `boardId`
     - `items: ProductRow[]`
     - `mapping: FieldMapping`
     - `layout: LayoutConfig`
   - While the request is in progress, the button shows a loading state.
   - On success, it displays:
     - `Created X cards and Y images on board {boardId}.`
     - Any per-row errors returned by the backend.

---

### Backend behavior & layout algorithm

Types used on the backend:

- `ProductRow = Record<string, string | number | null>`
- `FieldMapping = { titleField: string; subtitleFields: string[]; descriptionFields: string[]; imageField?: string; imageUrlTemplate?: string }`
- `LayoutConfig = { itemsPerRow: number; stepX: number; stepY: number; paddingX: number; paddingY: number }`

`POST /api/miro/board-items`:

1. Validates that:
   - `miroAccessToken`, `boardId`, `items[]`, `mapping.titleField` are present.
2. Calls the Miro REST API:
   - `GET https://api.miro.com/v2/boards/{boardId}/items`
   - Extracts `position.x` and optional `geometry.width` for each item.
3. Computes safe grid origin:
   - `maxX = max(item.position.x + item.geometry.width / 2)` when width is available; otherwise just `position.x`.
   - `startX = maxX + paddingX`
   - `startY = paddingY`
4. For each valid row (non-empty title):
   - `col = i % itemsPerRow`
   - `row = Math.floor(i / itemsPerRow)`
   - `x = startX + col * stepX`
   - `y = startY + row * stepY`
   - Card:
     - Title: value from `titleField`.
     - Subtitle: join non-empty `subtitleFields` with `–`.
     - Description: subtitle line + each `descriptionField` on its own line.
     - `POST https://api.miro.com/v2/boards/{boardId}/cards`
   - Image (optional):
     - URL:
       - If `imageUrlTemplate` is defined, apply `{{COLUMN_NAME}}` replacements using the row data.
       - Otherwise, treat the image column cell as a full URL.
     - Position: `{ x, y - 150 }` (above the card).
     - `POST https://api.miro.com/v2/boards/{boardId}/images`
5. Returns JSON with:
   - `createdCards`, `createdImages`, and `errors[]` (non-fatal per-row failures).

The backend does **not** persist or log your Miro access token beyond the lifetime of the HTTP request.



