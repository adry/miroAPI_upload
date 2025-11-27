export type ProductRow = Record<string, string | number | null>;

export interface FieldMapping {
  titleField: string;
  subtitleFields: string[];
  descriptionFields: string[];
  imageField?: string;
  imageUrlTemplate?: string;
  // Optional field to group products visually (e.g. Category, Division)
  groupByField?: string;
  // Optional secondary and tertiary grouping levels (e.g. Product Type, Season)
  secondaryGroupByField?: string;
  tertiaryGroupByField?: string;
}

export interface LayoutConfig {
  itemsPerRow: number;
  stepX: number;
  stepY: number;
  paddingX: number;
  paddingY: number;
}

export interface MiroBoardItemsRequestBody {
  miroAccessToken: string;
  boardId: string;
  items: ProductRow[];
  mapping: FieldMapping;
  layout: LayoutConfig;
}

export interface MiroBoardItemsResponseBody {
  createdCards: number;
  createdImages: number;
  errors: string[];
}


