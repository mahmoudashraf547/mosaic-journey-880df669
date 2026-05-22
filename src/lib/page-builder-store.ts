import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Block types that can be created dynamically
export type BlockType =
  | "section"
  | "card"
  | "upload"
  | "accordion"
  | "portfolio-item"
  | "text"
  | "gallery"
  | "dynamic-list";

export interface Block {
  id: string;
  type: BlockType;
  parentId: string | null; // null for root-level blocks
  tabId: string; // which tab this block belongs to
  order: number;
  config: BlockConfig;
  createdAt: string;
}

export interface BlockConfig {
  title?: string;
  defaultOpen?: boolean;
  showFiles?: boolean;
  description?: string;
  listKey?: string;
  itemPrefix?: string;
  addLabel?: string;
  [key: string]: unknown;
}

const BLOCKS_KEY = "page_builder::blocks";

let blocksCache: Block[] | null = null;
const blocksListeners = new Set<(blocks: Block[]) => void>();

// Default blocks for initial setup
const getDefaultBlocks = (): Block[] => {
  const timestamp = new Date().toISOString();
  return [
    // Home tab blocks
    {
      id: "home-hero",
      type: "section",
      parentId: null,
      tabId: "home",
      order: 0,
      config: { title: "البطل الرئيسي", defaultOpen: true, showFiles: false, isHero: true },
      createdAt: timestamp,
    },
    {
      id: "home-philosophy",
      type: "section",
      parentId: null,
      tabId: "home",
      order: 1,
      config: { title: "فلسفتي في التدريس", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "home-cv",
      type: "section",
      parentId: null,
      tabId: "home",
      order: 2,
      config: { title: "السيرة الذاتية / CV", defaultOpen: false, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "home-reflective-papers",
      type: "section",
      parentId: null,
      tabId: "home",
      order: 3,
      config: { title: "الأوراق التأمّلية التمهيدية", defaultOpen: false, showFiles: false, isCardsContainer: true },
      createdAt: timestamp,
    },
    // Academic tab blocks
    {
      id: "academic-unit-plan",
      type: "section",
      parentId: null,
      tabId: "academic",
      order: 0,
      config: { title: "خطة الوحدة المطوّرة 1", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "academic-axis-reflection",
      type: "section",
      parentId: null,
      tabId: "academic",
      order: 1,
      config: { title: "الورقة التأمّلية للمحور الأول", defaultOpen: false, showFiles: true },
      createdAt: timestamp,
    },
    // Diversity tab blocks
    {
      id: "diversity-axis-reflection",
      type: "section",
      parentId: null,
      tabId: "diversity",
      order: 0,
      config: { title: "الورقة التأمّلية للمحور", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "diversity-lesson-plans",
      type: "section",
      parentId: null,
      tabId: "diversity",
      order: 1,
      config: { title: "الخطط التدريسية", defaultOpen: false, showFiles: false, isLessonPlans: true },
      createdAt: timestamp,
    },
    // Values tab blocks
    {
      id: "values-axis-reflection",
      type: "section",
      parentId: null,
      tabId: "values",
      order: 0,
      config: { title: "الورقة التأمّلية للمحور", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "values-philosophy",
      type: "section",
      parentId: null,
      tabId: "values",
      order: 1,
      config: { title: "فلسفتي التدريسية", defaultOpen: false, showFiles: true },
      createdAt: timestamp,
    },
    // Research tab blocks
    {
      id: "research-axis-reflection",
      type: "section",
      parentId: null,
      tabId: "research",
      order: 0,
      config: { title: "الورقة التأمّلية للمحور", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "research-action",
      type: "section",
      parentId: null,
      tabId: "research",
      order: 1,
      config: { title: "مشروع البحث الإجرائي", defaultOpen: false, showFiles: true },
      createdAt: timestamp,
    },
    // Tech tab blocks
    {
      id: "tech-axis-reflection",
      type: "section",
      parentId: null,
      tabId: "tech",
      order: 0,
      config: { title: "الورقة التأمّلية للمحور", defaultOpen: true, showFiles: true },
      createdAt: timestamp,
    },
    {
      id: "tech-integration",
      type: "section",
      parentId: null,
      tabId: "tech",
      order: 1,
      config: { title: "توظيف التكنولوجيا في الخطط والدروس", defaultOpen: false, showFiles: true },
      createdAt: timestamp,
    },
    // Contact tab blocks
    {
      id: "contact-main",
      type: "section",
      parentId: null,
      tabId: "contact",
      order: 0,
      config: { title: "التواصل والتعليقات", defaultOpen: true, showFiles: false, isContact: true },
      createdAt: timestamp,
    },
  ];
};

async function loadBlocks(): Promise<Block[]> {
  if (blocksCache) return blocksCache;

  const { data } = await supabase
    .from("portfolio_content")
    .select("data")
    .eq("id", BLOCKS_KEY)
    .maybeSingle();

  if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
    blocksCache = data.data as Block[];
  } else {
    blocksCache = getDefaultBlocks();
    // Save default blocks to DB
    await saveBlocks(blocksCache);
  }

  return blocksCache;
}

async function saveBlocks(blocks: Block[]) {
  blocksCache = blocks;
  blocksListeners.forEach((l) => l(blocks));
  await supabase
    .from("portfolio_content")
    .upsert({ id: BLOCKS_KEY, data: blocks, updated_at: new Date().toISOString() });
}

export function usePageBuilder() {
  const [blocks, setBlocks] = useState<Block[]>(blocksCache ?? []);
  const [loading, setLoading] = useState(!blocksCache);

  useEffect(() => {
    let mounted = true;
    loadBlocks().then((b) => {
      if (mounted) {
        setBlocks([...b]);
        setLoading(false);
      }
    });
    const listener = (b: Block[]) => mounted && setBlocks([...b]);
    blocksListeners.add(listener);
    return () => {
      mounted = false;
      blocksListeners.delete(listener);
    };
  }, []);

  const getBlocksForTab = useCallback(
    (tabId: string) =>
      blocks
        .filter((b) => b.tabId === tabId && b.parentId === null)
        .sort((a, b) => a.order - b.order),
    [blocks]
  );

  const getChildBlocks = useCallback(
    (parentId: string) =>
      blocks.filter((b) => b.parentId === parentId).sort((a, b) => a.order - b.order),
    [blocks]
  );

  const addBlock = useCallback(
    async (
      tabId: string,
      type: BlockType,
      config: BlockConfig,
      parentId: string | null = null
    ) => {
      const siblings = blocks.filter((b) => b.tabId === tabId && b.parentId === parentId);
      const maxOrder = siblings.length > 0 ? Math.max(...siblings.map((b) => b.order)) : -1;

      const newBlock: Block = {
        id: crypto.randomUUID(),
        type,
        parentId,
        tabId,
        order: maxOrder + 1,
        config,
        createdAt: new Date().toISOString(),
      };

      const updated = [...blocks, newBlock];
      await saveBlocks(updated);
      return newBlock;
    },
    [blocks]
  );

  const duplicateBlock = useCallback(
    async (blockId: string) => {
      const block = blocks.find((b) => b.id === blockId);
      if (!block) return null;

      // Find children to duplicate as well
      const children = blocks.filter((b) => b.parentId === blockId);

      // Create new block with new ID
      const newBlockId = crypto.randomUUID();
      const newBlock: Block = {
        ...block,
        id: newBlockId,
        order: block.order + 0.5, // Insert right after original
        config: {
          ...block.config,
          title: block.config.title ? `${block.config.title} (نسخة)` : "قسم جديد (نسخة)",
        },
        createdAt: new Date().toISOString(),
      };

      // Duplicate children with new parent ID
      const newChildren = children.map((child) => ({
        ...child,
        id: crypto.randomUUID(),
        parentId: newBlockId,
        createdAt: new Date().toISOString(),
      }));

      // Re-normalize order values
      const updated = [...blocks, newBlock, ...newChildren];
      const normalized = normalizeOrders(updated);
      await saveBlocks(normalized);
      return newBlock;
    },
    [blocks]
  );

  const deleteBlock = useCallback(
    async (blockId: string) => {
      // Also delete all children
      const toDelete = new Set<string>([blockId]);
      let found = true;
      while (found) {
        found = false;
        for (const b of blocks) {
          if (b.parentId && toDelete.has(b.parentId) && !toDelete.has(b.id)) {
            toDelete.add(b.id);
            found = true;
          }
        }
      }

      const updated = blocks.filter((b) => !toDelete.has(b.id));
      await saveBlocks(updated);
    },
    [blocks]
  );

  const updateBlock = useCallback(
    async (blockId: string, updates: Partial<Block>) => {
      const updated = blocks.map((b) =>
        b.id === blockId ? { ...b, ...updates, config: { ...b.config, ...updates.config } } : b
      );
      await saveBlocks(updated);
    },
    [blocks]
  );

  const reorderBlocks = useCallback(
    async (tabId: string, parentId: string | null, orderedIds: string[]) => {
      const updated = blocks.map((b) => {
        if (b.tabId === tabId && b.parentId === parentId) {
          const newOrder = orderedIds.indexOf(b.id);
          if (newOrder !== -1) {
            return { ...b, order: newOrder };
          }
        }
        return b;
      });
      await saveBlocks(updated);
    },
    [blocks]
  );

  const moveBlock = useCallback(
    async (blockId: string, direction: "up" | "down") => {
      const block = blocks.find((b) => b.id === blockId);
      if (!block) return;

      const siblings = blocks
        .filter((b) => b.tabId === block.tabId && b.parentId === block.parentId)
        .sort((a, b) => a.order - b.order);

      const currentIndex = siblings.findIndex((s) => s.id === blockId);
      const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (targetIndex < 0 || targetIndex >= siblings.length) return;

      const target = siblings[targetIndex];
      const updated = blocks.map((b) => {
        if (b.id === blockId) return { ...b, order: target.order };
        if (b.id === target.id) return { ...b, order: block.order };
        return b;
      });

      await saveBlocks(updated);
    },
    [blocks]
  );

  return {
    blocks,
    loading,
    getBlocksForTab,
    getChildBlocks,
    addBlock,
    duplicateBlock,
    deleteBlock,
    updateBlock,
    reorderBlocks,
    moveBlock,
  };
}

function normalizeOrders(blocks: Block[]): Block[] {
  // Group by tabId and parentId
  const groups = new Map<string, Block[]>();
  for (const block of blocks) {
    const key = `${block.tabId}::${block.parentId ?? "root"}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(block);
  }

  // Sort and re-index each group
  const result: Block[] = [];
  for (const group of groups.values()) {
    group.sort((a, b) => a.order - b.order);
    group.forEach((b, i) => {
      result.push({ ...b, order: i });
    });
  }

  return result;
}
