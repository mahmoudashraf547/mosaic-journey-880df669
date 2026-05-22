import { useEffect, useState } from "react";
import { FileType2, Loader2 } from "lucide-react";
import { getPdfThumb } from "@/lib/pdf-thumb";
import { PdfPreviewModal } from "./PdfPreviewModal";

export function PdfThumb({ url }: { url: string }) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setThumb(null);
    setErr(false);
    getPdfThumb(url)
      .then((r) => {
        if (!alive) return;
        setThumb(r.thumb);
        setPages(r.pages);
      })
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [url]);

  if (err) {
    return (
      <div className="w-full h-full flex items-center justify-center text-rose-400">
        <FileType2 className="w-10 h-10" />
      </div>
    );
  }
  if (!thumb) {
    return (
      <div className="w-full h-full flex items-center justify-center text-violet-400">
        <Loader2 className="w-7 h-7 animate-spin" />
      </div>
    );
  }
  return (
    <PdfPreviewModal url={url}>
      <div className="relative w-full h-full group">
        <img src={thumb} alt="PDF preview" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all duration-300 flex flex-col items-center justify-center">
          <div className="flex items-center space-x-2 bg-black/50 p-2 rounded-lg">
            <FileType2 className="w-6 h-6 text-white" />
            <span className="text-white font-bold">{pages} pages</span>
          </div>
        </div>
      </div>
    </PdfPreviewModal>
  );
}