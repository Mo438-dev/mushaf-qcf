const STORAGE_PREFIX = 'mushaf-highlights-v1';

function storageKey(pageNumber: number): string {
  return `${STORAGE_PREFIX}:${pageNumber}`;
}

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getPageHighlights(pageNumber: number): Set<string> {
  if (!canUseStorage()) return new Set();

  const raw = window.localStorage.getItem(storageKey(pageNumber));
  if (!raw) return new Set();

  try {
    const parsed = JSON.parse(raw) as string[];
    return new Set(parsed);
  } catch {
    return new Set();
  }
}

export function savePageHighlights(pageNumber: number, highlightedTokenIds: Set<string>): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(storageKey(pageNumber), JSON.stringify(Array.from(highlightedTokenIds)));
}

export function toggleHighlight(pageNumber: number, tokenId: string): Set<string> {
  const next = getPageHighlights(pageNumber);

  if (next.has(tokenId)) {
    next.delete(tokenId);
  } else {
    next.add(tokenId);
  }

  savePageHighlights(pageNumber, next);
  return next;
}
