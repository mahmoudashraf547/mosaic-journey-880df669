import { useEffect, useRef, useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import { useContent } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";

type Props = {
  k: string;
  defaultValue: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  multiline?: boolean;
  className?: string;
  placeholder?: string;
};

export function EditableText({ k, defaultValue, as = "p", multiline, className = "", placeholder }: Props) {
  const { get, set } = useContent();
  const { isAdmin } = useAuth();
  const value = get(k, defaultValue);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  useEffect(() => setDraft(value), [value, editing]);
  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);

  if (editing && isAdmin) {
    const Common = (
      <div className="flex items-start gap-1.5 w-full">
        {multiline ? (
          <textarea
            ref={ref as any}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 rounded-lg border border-violet-300 bg-white/90 p-3 text-base shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400 min-h-[100px]"
            placeholder={placeholder}
          />
        ) : (
          <input
            ref={ref as any}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 rounded-lg border border-violet-300 bg-white/90 px-3 py-2 text-base shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400"
            placeholder={placeholder}
          />
        )}
        <button
          onClick={async () => { await set(k, draft); setEditing(false); }}
          className="p-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 shadow"
          aria-label="حفظ"
        ><Check className="w-4 h-4" /></button>
        <button
          onClick={() => { setDraft(value); setEditing(false); }}
          className="p-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow"
          aria-label="إلغاء"
        ><X className="w-4 h-4" /></button>
      </div>
    );
    return Common;
  }

  const Tag = as as any;
  return (
    <div className={`group relative inline-flex items-start gap-2 max-w-full ${multiline ? "w-full" : ""}`}>
      <Tag className={`${className} whitespace-pre-wrap break-words`}>{value || placeholder || "..."}</Tag>
      {isAdmin && (
        <button
          onClick={() => setEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition shrink-0 mt-1 p-1.5 rounded-md bg-white/80 hover:bg-violet-100 border border-violet-200 text-violet-600 shadow-sm"
          aria-label="تعديل"
        ><Pencil className="w-3.5 h-3.5" /></button>
      )}
    </div>
  );
}
