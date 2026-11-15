/**
 * Shapes shared by every backend module.
 *
 * Spring Data pages are serialized with VIA_DTO (see ApplicationConfig.java in the backend):
 * `{ content: [...], page: { size, number, totalElements, totalPages } }`. `number` is 0-based.
 */
export interface Page<T> {
  content: T[];
  page: PageMeta;
}

export interface PageMeta {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PageRequest {
  page?: number;
  size?: number;
  /** Spring format: `name,asc`. Only whitelisted fields are accepted by the backend. */
  sort?: string;
}

/** UUIDs are plain strings in JSON; the alias documents intent. */
export type Id = string;

/** ISO-8601 instant from the backend, always UTC, e.g. `2026-11-15T09:30:00Z`. */
export type IsoDateTime = string;

/**
 * Decimal quantities. The backend uses BigDecimal and sends JSON numbers with trailing zeros
 * removed (25000, 0.25). JavaScript numbers are exact for every realistic restaurant quantity,
 * so we keep them as `number` and format for display only.
 */
export type Decimal = number;
