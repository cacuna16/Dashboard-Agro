import type { Company } from "@/lib/types";

/**
 * Abstraction over the company data source.
 *
 * The application depends only on this interface, never on a concrete source.
 * Today it is fulfilled by {@link StaticJsonRepository}, which loads a bundled
 * JSON snapshot derived from the original Excel workbook. Swapping in a real
 * backend later only requires a new implementation (e.g. an `ApiRepository`
 * that fetches from a REST/GraphQL endpoint backed by Postgres) wired in
 * {@link getRepository} — no UI or analytics code needs to change.
 */
export interface CompanyRepository {
  /** Return the full universe of companies. */
  getAll(): Promise<Company[]>;
}

/** Loads companies from the static JSON snapshot served from /public/data. */
export class StaticJsonRepository implements CompanyRepository {
  private cache: Company[] | null = null;

  constructor(private readonly url = "/data/companies.json") {}

  async getAll(): Promise<Company[]> {
    if (this.cache) return this.cache;
    const res = await fetch(this.url);
    if (!res.ok) {
      throw new Error(`No se pudo cargar el dataset (${res.status})`);
    }
    const data = (await res.json()) as Company[];
    this.cache = data;
    return data;
  }
}

let repository: CompanyRepository | null = null;

/**
 * Resolve the active repository. Centralizing construction here means a future
 * migration to a database is a one-line change.
 */
export function getRepository(): CompanyRepository {
  if (!repository) {
    repository = new StaticJsonRepository();
  }
  return repository;
}
