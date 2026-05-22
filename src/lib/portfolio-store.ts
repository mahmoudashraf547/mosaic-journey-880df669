import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

const CONTENT_ID = "default";

export type ContentMap = Record<string, string>;

let cache: ContentMap | null = null;
const listeners = new Set<(c: ContentMap) => void>();

async function loadContent(): Promise<ContentMap> {
  if (cache) return cache;
  const { data } = await supabase
    .from("portfolio_content")
    .select("data")
    .eq("id", CONTENT_ID)
    .maybeSingle();
  cache = (data?.data as ContentMap) ?? {};
  return cache;
}

async function saveContent(next: ContentMap) {
  cache = next;
  listeners.forEach((l) => l(next));
  await supabase
    .from("portfolio_content")
    .upsert({ id: CONTENT_ID, data: next, updated_at: new Date().toISOString() });
}

export function useContent() {
  const [content, setContent] = useState<ContentMap>(cache ?? {});
  useEffect(() => {
    let mounted = true;
    loadContent().then((c) => mounted && setContent({ ...c }));
    const l = (c: ContentMap) => mounted && setContent({ ...c });
    listeners.add(l);
    return () => {
      mounted = false;
      listeners.delete(l);
    };
  }, []);

  const get = useCallback((key: string, fallback = "") => content[key] ?? fallback, [content]);
  const set = useCallback(async (key: string, value: string) => {
    const next = { ...(cache ?? {}), [key]: value };
    await saveContent(next);
  }, []);
  const remove = useCallback(async (key: string) => {
    const next = { ...(cache ?? {}) };
    delete next[key];
    await saveContent(next);
  }, []);
  const setMany = useCallback(async (patch: ContentMap) => {
    const next = { ...(cache ?? {}), ...patch };
    await saveContent(next);
  }, []);

  return { content, get, set, remove, setMany };
}

// Dynamic list of items (subsections / lessons / custom tabs) stored as JSON in content
export function useList(listKey: string, defaults: { id: string; label: string }[] = []) {
  const { get, set } = useContent();
  const raw = get(listKey, "");
  let items: { id: string; label: string }[];
  try {
    items = raw ? JSON.parse(raw) : defaults;
  } catch {
    items = defaults;
  }
  const save = (next: { id: string; label: string }[]) => set(listKey, JSON.stringify(next));
  return {
    items,
    add: (label: string) => save([...items, { id: crypto.randomUUID(), label }]),
    rename: (id: string, label: string) => save(items.map((i) => (i.id === id ? { ...i, label } : i))),
    remove: (id: string) => save(items.filter((i) => i.id !== id)),
    move: (from: number, to: number) => {
      const next = [...items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      save(next);
    },
  };
}
