// Lazy-load pdfjs only on the client to avoid SSR "DOMMatrix is not defined".
const cache = new Map<string, Promise<{ thumb: string; pages: number }>>();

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

export function getPdfThumb(url: string): Promise<{ thumb: string; pages: number }> {
  if (cache.has(url)) return cache.get(url)!;
  const p = (async () => {
    const pdfjsLib = await loadPdfjs();
    const loadingTask = pdfjsLib.getDocument({ url, disableAutoFetch: true, disableStream: false });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const scale = 400 / viewport.width;
    const scaled = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = scaled.width;
    canvas.height = scaled.height;
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport: scaled, canvas } as any).promise;
    return { thumb: canvas.toDataURL("image/jpeg", 0.8), pages: pdf.numPages };
  })();
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}
