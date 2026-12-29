export function pageCount(total: number, size: number): number { return size > 0 ? Math.ceil(Math.max(0,total)/size) : 0 }
