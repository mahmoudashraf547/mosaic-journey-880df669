import { useEffect, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { getDocxThumbText } from "./DocxViewer";

export function DocxThumb({ url }: { url: string }) {
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    setText(null);
    setErr(false);
    getDocxThumbText(url)
      .then((t) => alive && setText(t || " "))
      .catch(() => alive && setErr(true));
    return () => { alive = false; };
  }, [url]);

  if (err || text === null) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sky-50 to-indigo-50 text-sky-500">
        {err ? <FileText className="w-10 h-10" /> : <Loader2 className="w-6 h-6 animate-spin" />}
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white relative overflow-hidden">
      <div className="absolute inset-0 p-3 text-[8px] sm:text-[9px] leading-snug text-slate-700 font-serif" dir="auto">
        {text}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-transparent" />
      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-sky-500 text-white text-[9px] font-bold tracking-wide">DOCX</div>
    </div>
  );
}
