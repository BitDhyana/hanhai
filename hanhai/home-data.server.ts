import { env } from "cloudflare:workers";
import { getPublicCatalog } from "@/server/catalog/public";
import { withServerDataErrorHandling } from "@/server/error-handling";

/**
 * Homepage data contract owned by hanhai/.
 *
 * The upstream page data file is a thin passthrough to getPublicCatalog(). If a
 * future upstream release renames its fields, the storefront would read
 * undefined and throw during setup. This adapter pins the shape we consume and
 * degrades to empty sections instead.
 */
export type HomeData = Awaited<ReturnType<typeof getPublicCatalog>>;

const PRODUCT_KEYS = ["products", "items", "productList", "list"];
const CATEGORY_KEYS = ["categories", "categoryList", "cats"];

function pickArray(source: unknown, keys: string[]): unknown[] {
  if (!source || typeof source !== "object") return [];
  const record = source as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value)) return value;
  }
  return [];
}

export async function data(): Promise<HomeData> {
  const catalog: unknown = await withServerDataErrorHandling("page data: index", {}, () => getPublicCatalog(env.DB));
  return {
    products: pickArray(catalog, PRODUCT_KEYS),
    categories: pickArray(catalog, CATEGORY_KEYS),
  } as unknown as HomeData;
}
