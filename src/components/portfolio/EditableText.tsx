import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Pencil, Check, X, Bold, Italic, Underline, Type, Palette as PaletteIcon, RotateCcw } from "lucide-react";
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

type TextStyle = {
  fontSize?: string;
  color?: string;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

const FONT_FAMILIES = [
  { label: "افتراضي", value: "" },
  { label: "Tajawal", value: "'Tajawal', sans-serif" },
  { label: "Cairo", value: "'Cairo', sans-serif" },
  { label: "Amiri", value: "'Amiri', serif" },
  { label: "Scheherazade", value: "'Scheherazade New', serif" },
];

const FONT_SIZES = ["12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "40px", "48px", "60px"];
const COLORS = ["", "#1e1b4b", "#4c1d95", "#7c3aed", "#6366f1", "#0ea5e9", "#059669", "#dc2626", "#f59e0b", "#ec4899", "#0f172a", "#ffffff"];

function parseStyle(raw: string): TextStyle {
  if (!raw) return {};
  try { return JSON.parse(raw) as TextStyle; } catch { return {}; }
}

function styleToCss(s: TextStyle): CSSProperties {
  const css: CSSProperties = {};
  if (s.fontSize) css.fontSize = s.fontSize;
  if (s.color) css.color = s.color;
  if (s.fontFamily) css.fontFamily = s.fontFamily;
  if (s.bold) css.fontWeight = 800;
  if (s.italic) css.fontStyle = "italic";
  if (s.underline) css.textDecoration = "underline";
  return css;
}

export function EditableText({ k, defaultValue, as = "p", multiline, className = "", placeholder }: Props) {
  const { get, set, remove } = useContent();
  const { isAdmin } = useAuth();
  const value = get(k, defaultValue);
  const styleKey = `${k}::style`;
  const style = useMemo(() => parseStyle(get(styleKey, "")), [get, styleKey]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [showFmt, setShowFmt] = useState(false);
  const ref = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  useEffect(() => setDraft(value), [value, editing]);
  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);

  const updateStyle = (patch: Partial<TextStyle>) => {
    const next = { ...style, ...patch };
    set(styleKey, JSON.stringify(next));
  };

  const cssStyle = styleToCss(style);

  if (editing && isAdmin) {
    return (
      <div className="relative w-full">
        {/* Floating toolbar */}
        <div className="flex flex-wrap items-center gap-1 mb-2 p-1.5 rounded-xl bg-white shadow-lg ring-1 ring-violet-200 border border-violet-100">
          <button onClick={() => updateStyle({ bold: !style.bold })}
            className={`p-1.5 rounded-md hover:bg-violet-50 ${style.bold ? "bg-violet-100 text-violet-700" : "text-slate-600"}`} title="عريض"><Bold className="w-3.5 h-3.5" /></button>
          <button onClick={() => updateStyle({ italic: !style.italic })}
            className={`p-1.5 rounded-md hover:bg-violet-50 ${style.italic ? "bg-violet-100 text-violet-700" : "text-slate-600"}`} title="مائل"><Italic className="w-3.5 h-3.5" /></button>
          <button onClick={() => updateStyle({ underline: !style.underline })}
            className={`p-1.5 rounded-md hover:bg-violet-50 ${style.underline ? "bg-violet-100 text-violet-700" : "text-slate-600"}`} title="تحته خط"><Underline className="w-3.5 h-3.5" /></button>
          <div className="w-px h-5 bg-slate-200 mx-0.5" />
          <select value={style.fontSize ?? ""} onChange={(e) => updateStyle({ fontSize: e.target.value || undefined })}
            className="text-xs rounded-md border border-slate-200 px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-violet-300">
            <option value="">حجم</option>
            {FONT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={style.fontFamily ?? ""} onChange={(e) => updateStyle({ fontFamily: e.target.value || undefined })}
            className="text-xs rounded-md border border-slate-200 px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-violet-300 max-w-[110px]">
            {FONT_FAMILIES.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
          </select>
          <div className="flex items-center gap-0.5 px-1 border-r border-l border-slate-200 mx-0.5">
            <PaletteIcon className="w-3.5 h-3.5 text-slate-500" />
            {COLORS.slice(1).map((c) => (
              <button key={c} onClick={() => updateStyle({ color: c })}
                className={`w-4 h-4 rounded-full border ${style.color === c ? "ring-2 ring-violet-500" : "border-slate-300"}`}
                style={{ background: c }} title={c} />
            ))}
            <button onClick={() => updateStyle({ color: undefined })}
              className="text-[10px] px-1 text-slate-500 hover:text-violet-600" title="افتراضي">×</button>
          </div>
          <button onClick={() => remove(styleKey)}
            className="p-1.5 rounded-md hover:bg-amber-50 text-amber-600" title="إعادة تعيين التنسيق"><RotateCcw className="w-3.5 h-3.5" /></button>
        </div>

        <div className="flex items-start gap-1.5 w-full">
          {multiline ? (
            <textarea
              ref={ref as any}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={cssStyle}
              className="flex-1 rounded-lg border-2 border-violet-400 bg-white p-3 text-base shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400 min-h-[100px]"
              placeholder={placeholder}
            />
          ) : (
            <input
              ref={ref as any}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              style={cssStyle}
              className="flex-1 rounded-lg border-2 border-violet-400 bg-white px-3 py-2 text-base shadow-inner focus:outline-none focus:ring-2 focus:ring-violet-400"
              placeholder={placeholder}
            />
          )}
          <button onClick={async () => { await set(k, draft); setEditing(false); }}
            className="p-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 shadow" aria-label="حفظ"><Check className="w-4 h-4" /></button>
          <button onClick={() => { setDraft(value); setEditing(false); }}
            className="p-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow" aria-label="إلغاء"><X className="w-4 h-4" /></button>
        </div>
      </div>
    );
  }

  const Tag = as as any;
  const adminClass = isAdmin
    ? "outline outline-1 outline-dashed outline-transparent hover:outline-violet-400 hover:bg-violet-50/40 rounded-md px-1 -mx-1 cursor-text transition"
    : "";

  return (
    <div className={`group relative inline-flex items-start gap-2 max-w-full ${multiline ? "w-full" : ""}`}>
      <Tag
        className={`${className} ${adminClass} whitespace-pre-wrap break-words`}
        style={cssStyle}
        onClick={isAdmin ? () => setEditing(true) : undefined}
        title={isAdmin ? "انقر للتعديل" : undefined}
      >
        {value || placeholder || "..."}
      </Tag>
      {isAdmin && (
        <button
          onClick={() => setEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition shrink-0 mt-1 p-1.5 rounded-md bg-white/90 hover:bg-violet-100 border border-violet-200 text-violet-600 shadow-sm"
          aria-label="تعديل"
        ><Pencil className="w-3.5 h-3.5" /></button>
      )}
    </div>
  );
}
