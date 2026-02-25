export type ApiWord = {
  id: number;
  code_v2: string;
  line_number: number;
  char_type_name: string;
};

type ApiVerse = {
  id: number;
  words: ApiWord[];
};

type ApiResponse = {
  verses: ApiVerse[];
  pagination?: {
    next_page?: number | null;
  };
};

export type MushafToken = {
  tokenId: string;
  codeV2: string;
  charTypeName: string;
  lineNumber: number;
};

export type MushafLine = {
  lineNumber: number;
  tokens: MushafToken[];
};

const API_BASE = 'https://api.quran.com/api/v4';

function toApiUrl(pageNumber: number, apiPage: number): string {
  const params = new URLSearchParams({
    words: 'true',
    per_page: '50',
    page: String(apiPage),
    word_fields: 'code_v2,line_number,char_type_name'
  });

  return `${API_BASE}/verses/by_page/${pageNumber}?${params.toString()}`;
}

async function fetchVersesChunk(pageNumber: number, apiPage: number): Promise<ApiResponse> {
  const response = await fetch(toApiUrl(pageNumber, apiPage), {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(`فشل جلب بيانات الصفحة: ${response.status}`);
  }

  return (await response.json()) as ApiResponse;
}

export async function fetchMushafPage(pageNumber: number): Promise<MushafLine[]> {
  const lineMap = new Map<number, MushafToken[]>();
  let apiPage = 1;

  while (true) {
    const payload = await fetchVersesChunk(pageNumber, apiPage);

    for (const verse of payload.verses ?? []) {
      for (const word of verse.words ?? []) {
        const lineNumber = word.line_number;
        const lineTokens = lineMap.get(lineNumber) ?? [];

        lineTokens.push({
          tokenId: `${lineNumber}-${lineTokens.length}`,
          codeV2: word.code_v2,
          charTypeName: word.char_type_name,
          lineNumber
        });

        if (!lineMap.has(lineNumber)) {
          lineMap.set(lineNumber, lineTokens);
        }
      }
    }

    const nextPage = payload.pagination?.next_page;
    if (!nextPage) break;
    apiPage = nextPage;
  }

  // Madinah Mushaf layout is fixed to 15 text lines.
  const normalized: MushafLine[] = [];
  for (let lineNumber = 1; lineNumber <= 15; lineNumber += 1) {
    normalized.push({
      lineNumber,
      tokens: lineMap.get(lineNumber) ?? []
    });
  }

  return normalized;
}
