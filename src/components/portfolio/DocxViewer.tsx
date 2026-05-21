import { useEffect, useState } from "react";
import { Loader2, AlertCircle, Download } from "lucide-react";

const cache = new Map<string, Promise<string>>();

async function fetchDocxHtml(url: string): Promise<string> {
  if (cache.has(url)) return cache.get(url)!;
  const p = (async () => {
    // @ts-ignore - no types for browser bundle
    const mammoth = await import("mammoth/mammoth.browser");
    const res = await fetch(url);
    if (!res.ok) throw new Error("تعذّر تنزيل ملف Word");
    const buf = await res.arrayBuffer();
    const out = await (mammoth as any).convertToHtml({ arrayBuffer: buf });
    return out.value as string;
  })();
  cache.set(url, p);
  p.catch(() => cache.delete(url));
  return p;
}

export function DocxViewer({ url }: { url: string }) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setHtml(null);
    setError(null);
    fetchDocxHtml(url)
      .then((h) => alive && setHtml(h))
      .catch((e) => alive && setError(e?.message ?? "تعذّر معاينة الملف"));
    return () => { alive = false; };
  }, [url]);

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

  if (!html) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-violet-700">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm">جاري تجهيز ملف Word...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-slate-100 px-2 sm:px-6 py-4">
      <div
        className="docx-preview mx-auto max-w-3xl bg-white shadow-md rounded-md p-6 sm:p-10 text-slate-800 leading-relaxed"
        dir="auto"
        // mammoth output is structural HTML from a user-uploaded doc; rendered inside isolated modal
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export async function getDocxThumbText(url: string): Promise<string> {
  const html = await fetchDocxHtml(url);
  // strip tags for thumbnail preview
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return (tmp.textContent || "").trim().slice(0, 260);
}
