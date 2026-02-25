'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchMushafPage, type MushafLine } from '@/lib/api';
import { getPageHighlights, toggleHighlight } from '@/lib/highlights';

type MushafPageProps = {
  pageNumber: number;
};

function qcfFontFamily(pageNumber: number): string {
  return `QCFv2Page${pageNumber}`;
}

function qcfFontUrl(pageNumber: number): string {
  return `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${pageNumber}.woff2`;
}

export default function MushafPage({ pageNumber }: MushafPageProps) {
  const [lines, setLines] = useState<MushafLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fontError, setFontError] = useState<string | null>(null);
  const [fontReady, setFontReady] = useState(false);
  const [highlights, setHighlights] = useState<Set<string>>(new Set());

  const fontFamily = useMemo(() => qcfFontFamily(pageNumber), [pageNumber]);

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setLoading(true);
      setFetchError(null);
      try {
        const data = await fetchMushafPage(pageNumber);
        if (cancelled) return;
        setLines(data);
        setHighlights(getPageHighlights(pageNumber));
      } catch (error) {
        if (cancelled) return;
        setFetchError(error instanceof Error ? error.message : 'فشل جلب بيانات الصفحة.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPage();
    return () => {
      cancelled = true;
    };
  }, [pageNumber]);

  useEffect(() => {
    let cancelled = false;

    async function loadFont() {
      setFontReady(false);
      setFontError(null);

      const styleId = `qcf-face-${pageNumber}`;
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          @font-face {
            font-family: "${fontFamily}";
            src: url("${qcfFontUrl(pageNumber)}") format("woff2");
            font-weight: normal;
            font-style: normal;
            font-display: block;
          }
        `;
        document.head.appendChild(style);
      }

      try {
        await document.fonts.load(`32px "${fontFamily}"`);
        if (!cancelled) setFontReady(true);
      } catch {
        if (!cancelled) {
          setFontError('فشل تحميل خط QCF لهذه الصفحة.');
        }
      }
    }

    loadFont();
    return () => {
      cancelled = true;
    };
  }, [pageNumber, fontFamily]);

  function onTokenClick(tokenId: string) {
    const next = toggleHighlight(pageNumber, tokenId);
    setHighlights(new Set(next));
  }

  if (fetchError) {
    return <div className="state-box">{fetchError}</div>;
  }

  if (loading || !fontReady) {
    return (
      <div className="mushaf-frame">
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    );
  }

  return (
    <div className="mushaf-frame">
      {fontError ? (
        <div className="state-box" style={{ marginBottom: 12 }}>
          {fontError}
        </div>
      ) : null}

      <div className="mushaf-page" style={{ fontFamily }} aria-label={`صفحة ${pageNumber}`}>
        {lines.map((line) => (
          <div className="line" key={line.lineNumber}>
            {line.tokens.map((token) => {
              const isHighlighted = highlights.has(token.tokenId);
              const tokenClass =
                token.charTypeName === 'word'
                  ? 'glyph token-word'
                  : token.charTypeName === 'end'
                  ? 'glyph token-end'
                  : 'glyph';

              return (
                <span
                  key={token.tokenId}
                  className={isHighlighted ? `${tokenClass} hl` : tokenClass}
                  onClick={() => onTokenClick(token.tokenId)}
                >
                  {token.codeV2}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
