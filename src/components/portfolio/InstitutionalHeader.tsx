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
      const { error } = await supabase.storage.from("portfolio").upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: pub } = supabase.storage.from("portfolio").getPublicUrl(path);
      await set("institution::logo", pub.publicUrl);
      toast.success("تم رفع الشعار");
    } catch (e: any) {
      toast.error(e.message ?? "تعذّر رفع الشعار");
    }
  };

  return (
    <header className="relative overflow-hidden border-b border-white/60 bg-gradient-to-l from-white/85 via-violet-50/80 to-indigo-50/80 backdrop-blur-xl">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(167,139,250,0.18),transparent_60%)] pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-300/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-5 sm:px-10 py-6 sm:py-9 relative">
        <div className="flex items-center gap-5 sm:gap-8">
          {/* Logo */}
          <div className="shrink-0 relative group">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-white shadow-xl ring-1 ring-violet-200/70 flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt="شعار الجامعة" className="w-full h-full object-contain p-2" />
              ) : (
                <div className="flex flex-col items-center justify-center text-violet-400">
                  <GraduationCap className="w-9 h-9 sm:w-10 sm:h-10" />
                  <span className="text-[10px] mt-1 font-medium">شعار الجامعة</span>
                </div>
              )}
            </div>
            {isAdmin && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <button onClick={() => fileRef.current?.click()}
                  className="p-1.5 rounded-lg bg-violet-600 text-white shadow-md hover:bg-violet-700" title="رفع شعار"><Upload className="w-3 h-3" /></button>
                {logoUrl && (
                  <button onClick={() => set("institution::logo", "")}
                    className="p-1.5 rounded-lg bg-rose-500 text-white shadow-md hover:bg-rose-600" title="إزالة الشعار"><Trash2 className="w-3 h-3" /></button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ""; }} />
              </div>
            )}
          </div>

          {/* Vertical accent rule */}
          <div className="hidden sm:block w-px self-stretch bg-gradient-to-b from-transparent via-violet-300 to-transparent shrink-0" />

          {/* Institution text — vertically stacked */}
          <div className="flex-1 min-w-0 text-right flex flex-col gap-1.5 sm:gap-2 py-1">
            <EditableText
              k="institution::university"
              defaultValue="جامعة السلطان قابوس"
              as="h1"
              className="text-xl sm:text-3xl font-black text-violet-950 tracking-tight leading-tight"
            />
            <EditableText
              k="institution::college"
              defaultValue="كلية التربية"
              as="p"
              className="text-base sm:text-xl font-bold text-violet-800 leading-snug"
            />
            <EditableText
              k="institution::department"
              defaultValue="قسم المناهج وطرق التدريس"
              as="p"
              className="text-sm sm:text-base font-medium text-violet-700/90 leading-snug"
            />
            <div className="flex items-center gap-2 mt-0.5">
              <span className="inline-block w-6 sm:w-10 h-[2px] bg-gradient-to-l from-indigo-500 to-violet-400 rounded-full" />
              <EditableText
                k="institution::major"
                defaultValue="التربية الفنية"
                as="p"
                className="text-sm sm:text-base font-bold text-indigo-700 tracking-wide"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
