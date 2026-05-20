import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type PortfolioFile = {
  id: string;
  section_key: string;
  name: string;
  path: string;
  url: string;
  mime: string | null;
  size: number | null;
  created_at: string;
};

export function useFiles(sectionKey: string) {
  const [files, setFiles] = useState<PortfolioFile[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const { data } = await supabase
      .from("portfolio_files")
      .select("*")
      .eq("section_key", sectionKey)
      .order("created_at", { ascending: false });
    setFiles((data as PortfolioFile[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [sectionKey]);

  const upload = async (file: File) => {
    const path = `${sectionKey}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    const { error: upErr } = await supabase.storage.from("portfolio").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (upErr) throw upErr;
    const { data: pub } = supabase.storage.from("portfolio").getPublicUrl(path);
    const { error: dbErr } = await supabase.from("portfolio_files").insert({
      section_key: sectionKey,
      name: file.name,
      path,
      url: pub.publicUrl,
      mime: file.type,
      size: file.size,
    });
    if (dbErr) throw dbErr;
    await refresh();
  };

  const remove = async (f: PortfolioFile) => {
    await supabase.storage.from("portfolio").remove([f.path]);
    await supabase.from("portfolio_files").delete().eq("id", f.id);
    await refresh();
  };

  return { files, loading, upload, remove, refresh };
}
