import * as pdfjsLib from "pdfjs-dist";
// @ts-ignore
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const cache = new Map<string, Promise<{ thumb: string; pages: number }>>();

export function getPdfThumb(url: string): Promise<{ thumb: string; pages: number }> {
  if (cache.has(url)) return cache.get(url)!;
  const p = (async () => {
    const loadingTask = pdfjsLib.getDocument({ url, disableAutoFetch: true, disableStream: false });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });
    const targetW = 400;
    const scale = targetW / viewport.width;
    const scaled = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = scaled.width;
    canvas.height = scaled.height;
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport: scaled, canvas } as any).promise;
    const thumb = canvas.toDataURL("image/jpeg", 0.8);
    return { thumb, pages: pdf.numPages };
  })();
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}
