import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Download, ArrowRight } from "lucide-react";
import { PdfViewer } from "./PdfViewer";
import { DocxViewer } from "./DocxViewer";

export type PreviewFile = {
  url: string;
  name: string;
  mime: string | null;
};

export function PdfPreviewModal({ file, onClose }: { file: PreviewFile | null; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Mount portal client-side only
  useEffect(() => { setMounted(true); }, []);

  // Animate in / handle scroll lock + esc + focus
  useEffect(() => {
    if (!file) return;

    // Lock body scroll while preserving scroll position
    const scrollY = window.scrollY;
    const prev = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    setLoading(true);
    const raf = requestAnimationFrame(() => setVisible(true));
    const t = setTimeout(() => closeBtnRef.current?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        // simple focus trap
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button, textarea, input, select, iframe, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.position = prev.position;
      document.body.style.top = prev.top;
      document.body.style.width = prev.width;
      document.body.style.overflow = prev.overflow;
      window.scrollTo(0, scrollY);
      setVisible(false);
    };
  }, [file, onClose]);

  if (!mounted || !file) return null;

  const isImage = file.mime?.startsWith("image/");
  const isVideo = file.mime?.startsWith("video/");
  const isPdf = file.mime === "application/pdf";

  const node = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={file.name}
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-violet-950/80 backdrop-blur-md" aria-hidden="true" />

      {/* Floating close — always on top */}
      <button
        ref={closeBtnRef}
        onClick={onClose}
        aria-label="إغلاق المعاينة"
        className="absolute top-3 right-3 sm:top-4 sm:right-4 z-[10001] w-11 h-11 rounded-full bg-white text-violet-700 shadow-xl hover:bg-violet-50 hover:scale-105 active:scale-95 transition flex items-center justify-center"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Dialog */}
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-[10000] bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] sm:max-h-[90vh] flex flex-col overflow-hidden transform transition-all duration-200 ${
          visible ? "scale-100 translate-y-0" : "scale-95 translate-y-2"
        }`}
      >
        <div className="flex items-center justify-between gap-2 p-3 sm:p-4 border-b bg-gradient-to-l from-violet-50 to-indigo-50">
          <h3 className="font-semibold text-violet-900 truncate text-sm sm:text-base pr-2">{file.name}</h3>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={file.url}
              target="_blank"
              rel="noreferrer"
              download
              className="p-2 rounded-lg hover:bg-violet-100 text-violet-700"
              aria-label="تنزيل الملف"
              title="تنزيل"
            >
              <Download className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50 relative min-h-[50vh]">
          {isImage && (
            <img src={file.url} alt={file.name} className="w-full h-auto" />
          )}
          {isVideo && (
            <video src={file.url} controls className="w-full max-h-[75vh] bg-black" />
          )}
          {isPdf && (
            <>
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 z-10">
                  <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
                  <p className="text-sm text-violet-700">جاري تحميل ملف PDF...</p>
                </div>
              )}
              <iframe
                key={file.url}
                src={`${file.url}#toolbar=1&view=FitH`}
                title={file.name}
                className="w-full h-[70vh] sm:h-[75vh] border-0 block"
                onLoad={() => setLoading(false)}
              />
            </>
          )}
          {!isImage && !isVideo && !isPdf && (
            <div className="p-10 text-center text-muted-foreground">
              <p className="mb-4">لا يمكن معاينة هذا النوع من الملفات مباشرةً.</p>
              <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white"
              >
                <Download className="w-4 h-4" /> تنزيل الملف
              </a>
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 border-t bg-white flex items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gradient-brand text-white shadow hover:opacity-90 transition text-sm font-medium"
          >
            <ArrowRight className="w-4 h-4" /> العودة إلى المعرض
          </button>
          <a
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs sm:text-sm text-violet-600 hover:text-violet-800 underline"
          >
            فتح في نافذة جديدة
          </a>
        </div>
      </div>
    </div>
  );

  return createPortal(node, document.body);
}
