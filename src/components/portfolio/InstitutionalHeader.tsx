import { useRef } from "react";
import { GraduationCap, Upload, Trash2 } from "lucide-react";
import { EditableText } from "./EditableText";
import { useContent } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function InstitutionalHeader() {
  const { get, set } = useContent();
  const { isAdmin } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const logoUrl = get("institution::logo", "");

  const handleUpload = async (file: File) => {
    try {
      const path = `institution/logo-${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
      const { error } = await supabase.storage
        .from("portfolio")
        .upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: pub } = supabase.storage.from("portfolio").getPublicUrl(path);
      await set("institution::logo", pub.publicUrl);
      toast.success("تم رفع الشعار");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "تعذّر رفع الشعار";
      toast.error(message);
    }
  };

  return (
    <header className="relative overflow-hidden border-b border-violet-200/60 bg-gradient-to-l from-white/90 via-violet-50/85 to-indigo-50/85 backdrop-blur-xl">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(167,139,250,0.12),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-10 py-7 sm:py-10 relative">
        <div className="flex items-center gap-6 sm:gap-10">
          {/* Logo */}
          <div className="shrink-0 relative group">
            <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl bg-white shadow-xl shadow-violet-200/50 ring-1 ring-violet-100 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-[1.02]">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="شعار الجامعة"
                  className="w-full h-full object-contain p-3"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-violet-400 gap-1">
                  <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12" />
                  <span className="text-[10px] sm:text-xs font-medium text-violet-500">
                    شعار الجامعة
                  </span>
                </div>
              )}
            </div>
            {isAdmin && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="p-2 rounded-lg bg-violet-600 text-white shadow-lg hover:bg-violet-700 transition-colors"
                  title="رفع شعار"
                >
                  <Upload className="w-3.5 h-3.5" />
                </button>
                {logoUrl && (
                  <button
                    onClick={() => set("institution::logo", "")}
                    className="p-2 rounded-lg bg-rose-500 text-white shadow-lg hover:bg-rose-600 transition-colors"
                    title="إزالة الشعار"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                    e.target.value = "";
                  }}
                />
              </div>
            )}
          </div>

          {/* Institution text — clean professional layout */}
          <div className="flex-1 min-w-0 text-right space-y-2 sm:space-y-3">
            {/* University name */}
            <EditableText
              k="institution::university"
              defaultValue="جامعة السلطان قابوس"
              as="h1"
              className="text-2xl sm:text-4xl font-black text-violet-950 tracking-tight leading-tight"
            />

            {/* College name */}
            <EditableText
              k="institution::college"
              defaultValue="كلية التربية"
              as="p"
              className="text-lg sm:text-2xl font-bold text-violet-800 leading-snug"
            />

            {/* Department */}
            <EditableText
              k="institution::department"
              defaultValue="قسم المناهج وطرق التدريس"
              as="p"
              className="text-sm sm:text-lg font-medium text-violet-700/90 leading-snug"
            />

            {/* Major with elegant styling - no horizontal line */}
            <div className="pt-2 sm:pt-3">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-l from-violet-100/80 to-indigo-100/80 border border-violet-200/50">
                <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500" />
                <EditableText
                  k="institution::major"
                  defaultValue="التربية الفنية"
                  as="span"
                  className="text-base sm:text-lg font-bold text-indigo-700 tracking-wide"
                />
              </div>
            </div>

            {/* Optional subtitle/placeholder area for future content */}
            <div className="pt-1">
              <EditableText
                k="institution::subtitle"
                defaultValue=""
                as="p"
                placeholder="أضف نصًا إضافيًا هنا..."
                className="text-sm text-violet-600/70 italic"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom border accent */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-violet-400/40 to-transparent" />
    </header>
  );
}
