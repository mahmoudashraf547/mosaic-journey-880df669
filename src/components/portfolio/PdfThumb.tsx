import { useEffect, useState } from "react";
import { FileType2, Loader2 } from "lucide-react";
import { getPdfThumb } from "@/lib/pdf-thumb";

export function PdfThumb({ url, onPages }: { url: string; onPages?: (n: number) => void }) {
  const [thumb, setThumb] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setThumb(null);
    setErr(false);
    getPdfThumb(url)
      .then((r) => {
        if (!alive) return;
        setThumb(r.thumb);
        onPages?.(r.pages);
      })
      .catch(() => alive && setErr(true));
    return () => { alive = false; };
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
  return <img src={thumb} alt="PDF preview" className="w-full h-full object-cover" loading="lazy" />;
}
