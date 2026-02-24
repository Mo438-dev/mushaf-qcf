'use client';

import { useEffect, useRef, useState } from 'react';
import MushafPage from '@/components/MushafPage';

type PageViewerProps = {
  initialPage?: number;
};

const MIN_PAGE = 1;
const MAX_PAGE = 604;

function clampPage(page: number): number {
  if (!Number.isFinite(page)) return MIN_PAGE;
  return Math.max(MIN_PAGE, Math.min(MAX_PAGE, page));
}

export default function PageViewer({ initialPage = 582 }: PageViewerProps) {
  const [pageNumber, setPageNumber] = useState<number>(clampPage(initialPage));
  const [inputValue, setInputValue] = useState<string>(String(clampPage(initialPage)));
  const swipeRef = useRef<{ x: number; y: number; pointerId: number | null }>({
    x: 0,
    y: 0,
    pointerId: null
  });

  useEffect(() => {
    setInputValue(String(pageNumber));
  }, [pageNumber]);

  function goPrev() {
    setPageNumber((prev) => clampPage(prev - 1));
  }

  function goNext() {
    setPageNumber((prev) => clampPage(prev + 1));
  }

  function goToPage() {
    const parsed = Number(inputValue);
    setPageNumber(clampPage(parsed));
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    swipeRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId
    };
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (swipeRef.current.pointerId !== event.pointerId) return;

    const dx = event.clientX - swipeRef.current.x;
    const dy = event.clientY - swipeRef.current.y;
    const isHorizontal = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy);

    if (!isHorizontal) return;
    if (dx < 0) {
      goNext();
    } else {
      goPrev();
    }
  }

  return (
    <main className="page-root">
      <section className="viewer-shell">
        <div className="toolbar">
          <button className="btn" onClick={goPrev} disabled={pageNumber <= MIN_PAGE}>
            السابق
          </button>
          <button className="btn" onClick={goNext} disabled={pageNumber >= MAX_PAGE}>
            التالي
          </button>
          <input
            className="page-input"
            type="number"
            min={MIN_PAGE}
            max={MAX_PAGE}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goToPage();
            }}
          />
          <button className="go-btn" onClick={goToPage}>
            انتقال
          </button>
        </div>

        <div className="page-meta">الصفحة {pageNumber} من 604</div>

        <div onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          <MushafPage pageNumber={pageNumber} />
        </div>
      </section>
    </main>
  );
}
