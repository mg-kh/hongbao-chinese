export const DEFAULT_PAGE_LIMIT = 10;

/** The `{ items, page, limit, total, totalPage }` shape paginated lists return. */
export const paginated = <T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
) => ({
  items,
  page,
  limit,
  total,
  totalPage: Math.ceil(total / limit),
});
