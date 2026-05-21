import { useEffect, useRef, useState } from "react";
import { Loader2, ZoomIn, ZoomOut, AlertCircle, Download } from "lucide-react";

// Lazy pdfjs (client-only) — shared with pdf-thumb
let pdfjsPromise: Promise<any> | null = null;
async function loadPdfjs() {
  if (typeof window === "undefined") throw new Error("pdfjs is client-only");
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import("pdfjs-dist");
      // @ts-ignore
      const workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

export function PdfViewer({ url, fileName }: { url: string; fileName?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1); // 1 = fit-to-width

  useEffect(() => {
    let alive = true;
    setPdf(null);
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const pdfjs = await loadPdfjs();
        const task = pdfjs.getDocument({ url, disableAutoFetch: false, disableStream: false });
        const doc = await task.promise;
        if (!alive) return;
        setPdf(doc);
        setNumPages(doc.numPages);
        setLoading(false);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? "تعذّر تحميل ملف PDF");
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [url]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-violet-700">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm">جاري تحميل ملف PDF...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-rose-600 px-4 text-center">
        <AlertCircle className="w-8 h-8" />
        <p className="text-sm font-medium">{error}</p>
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white text-sm">
          <Download className="w-4 h-4" /> تنزيل الملف
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Zoom toolbar */}
      <div className="flex items-center justify-center gap-2 px-3 py-2 border-b bg-white/80 backdrop-blur sticky top-0 z-10">
        <button
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
          className="p-1.5 rounded-lg hover:bg-violet-100 text-violet-700"
          aria-label="تصغير"
        ><ZoomOut className="w-4 h-4" /></button>
        <span className="text-xs text-violet-700 w-12 text-center font-mono">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => setZoom((z) => Math.min(3, z + 0.15))}
          className="p-1.5 rounded-lg hover:bg-violet-100 text-violet-700"
          aria-label="تكبير"
        ><ZoomIn className="w-4 h-4" /></button>
        <span className="mx-2 text-xs text-violet-500">·</span>
        <span className="text-xs text-violet-600">{numPages} صفحة</span>
      </div>

      <div ref={containerRef} className="flex-1 overflow-auto bg-slate-100 px-2 sm:px-4 py-4">
        <div className="flex flex-col items-center gap-3">
          {Array.from({ length: numPages }, (_, i) => (
            <PdfPage key={`${url}-${i + 1}-${zoom}`} pdf={pdf} pageNumber={i + 1} container={containerRef.current} zoom={zoom} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PdfPage({ pdf, pageNumber, container, zoom }: { pdf: any; pageNumber: number; container: HTMLDivElement | null; zoom: number; }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: any = null;
    (async () => {
      const page = await pdf.getPage(pageNumber);
      if (cancelled) return;
      const unscaled = page.getViewport({ scale: 1 });
      const availableWidth = (container?.clientWidth ?? window.innerWidth) - 32;
      const fitScale = Math.min(availableWidth / unscaled.width, 2.5);
      const scale = fitScale * zoom;
      const dpr = window.devicePixelRatio || 1;
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      if (wrapperRef.current) {
        wrapperRef.current.style.width = `${Math.floor(viewport.width)}px`;
        wrapperRef.current.style.height = `${Math.floor(viewport.height)}px`;
      }
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderTask = page.render({ canvasContext: ctx, viewport, canvas } as any);
      try {
        await renderTask.promise;
        if (!cancelled) setRendered(true);
      } catch { /* cancelled */ }
    })();
    return () => {
      cancelled = true;
      try { renderTask?.cancel(); } catch { /* noop */ }
    };
  }, [pdf, pageNumber, container, zoom]);

  return (
    <div
      ref={wrapperRef}
      className="relative bg-white shadow-md rounded-sm"
      style={{ minHeight: 200, minWidth: 200 }}
    >
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center text-violet-400">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      )}
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}
