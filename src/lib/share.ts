export const MIN_PER_ROW = 1;
export const MAX_PER_ROW = 5;

export function parsePerRow(value: string | string[] | null | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  if (!Number.isInteger(parsed)) {
    return undefined;
  }

  return Math.min(MAX_PER_ROW, Math.max(MIN_PER_ROW, parsed));
}

export function sharePath(username: string, perRow?: number) {
  const path = `/${encodeURIComponent(username)}`;
  return perRow ? `${path}?perRow=${perRow}` : path;
}
