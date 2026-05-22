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
      const path = `institution/logo-${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`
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
    <header className="relative overflow-hidden rounded-b-3xl shadow-2xl shadow-violet-200/50 border-b border-white/60 bg-gradient-to-l from-white/80 via-violet-50/70 to-indigo-50/70 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Logo */}
          <div className="shrink-0 relative group">
            <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl bg-white/80 shadow-xl ring-1 ring-white/50 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:shadow-2xl">
              {logoUrl ? (
                <img src={logoUrl} alt="شعار الجامعة" className="w-full h-full object-contain p-2" />
              ) : (
                <div className="flex flex-col items-center justify-center text-violet-400">
                  <GraduationCap className="w-9 h-9 sm:w-12 sm:h-12" />
                  <span className="text-xs mt-1 font-medium text-center px-2">شعار الجامعة</span>
                </div>
              )}
            </div>
            {isAdmin && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button onClick={() => fileRef.current?.click()}
                  className="p-2 rounded-full bg-violet-600 text-white shadow-lg hover:bg-violet-700 hover:scale-110 transition-all" title="رفع شعار">
                  <Upload className="w-3.5 h-3.5" />
                </button>
                {logoUrl && (
                  <button onClick={() => set("institution::logo", "")}
                    className="p-2 rounded-full bg-rose-500 text-white shadow-lg hover:bg-rose-600 hover:scale-110 transition-all" title="إزالة الشعار">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ""; }} />
              </div>
            )}
          </div>

          {/* Institution text — vertically stacked */}
          <div className="flex-1 min-w-0 text-right flex flex-col gap-1 sm:gap-2">
            <EditableText
              k="institution::university"
              defaultValue="جامعة السلطان قابوس"
              as="h1"
              className="text-xl sm:text-3xl font-bold text-violet-950 tracking-tight"
            />
            <EditableText
              k="institution::college"
              defaultValue="كلية التربية"
              as="p"
              className="text-base sm:text-2xl font-medium text-violet-800"
            />
            <EditableText
              k="institution::department"
              defaultValue="قسم المناهج وطرق التدريس"
              as="p"
              className="text-sm sm:text-lg font-normal text-violet-700/90"
            />
            <EditableText
              k="institution::major"
              defaultValue="التربية الفنية"
              as="p"
              className="text-base sm:text-xl font-semibold text-indigo-700 tracking-wide mt-2 pt-2 border-t border-violet-200/50"
            />
          </div>
        </div>
      </div>
    </header>
  );
}