export function parsePagination(page: number, pageSize: number) {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) throw new Error('分页参数无效')
  return { page, pageSize }
}
