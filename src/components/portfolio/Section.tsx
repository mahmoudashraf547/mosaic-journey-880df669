import { useState, type ReactNode } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { EditableText } from "./EditableText";
import { FileGallery } from "./FileGallery";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { AdminControls } from "./AdminControls";
import type { BlockType, Block } from "@/lib/page-builder-store";

type Props = {
  sectionKey: string;
  defaultTitle: string;
  description?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onDelete?: () => void;
  showFiles?: boolean;
  // New dynamic block props
  block?: Block;
  onDuplicate?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onAddBlock?: (type: BlockType) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  isFirstBlock?: boolean;
  isLastBlock?: boolean;
};

export function Section({
  sectionKey,
  defaultTitle,
  description,
  children,
  defaultOpen = false,
  onDelete,
  showFiles = true,
  block,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp = true,
  canMoveDown = true,
}: Props) {
  const { get, set } = useContent();
  const { isAdmin } = useAuth();
  const hidden = get(`${sectionKey}::hidden`) === "1";
  const [open, setOpen] = useState(defaultOpen);

  if (hidden) return null;

  const handleDelete = () => {
    if (onDelete) {
      onDelete();
    } else {
      // Use hide functionality as fallback
      if (confirm("إخفاء هذا القسم؟ يمكنك الإظهار لاحقًا من لوحة الإعدادات.")) {
        set(`${sectionKey}::hidden`, "1");
      }
    }
  };

  const sectionContent = (
    <div className="glass rounded-3xl overflow-hidden hover-lift animate-fade-up">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 p-5 text-right hover:bg-white/30 transition"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-2 h-10 rounded-full gradient-brand shrink-0" />
          <div className="flex-1 min-w-0 text-right" onClick={(e) => e.stopPropagation()}>
            <EditableText
              k={`${sectionKey}::title`}
              defaultValue={block?.config.title ?? defaultTitle}
              as="h3"
              className="text-lg sm:text-xl font-bold text-violet-900"
            />
            {description && (
              <p className="text-sm text-violet-700/70 mt-0.5">{description}</p>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-violet-600 transition-transform shrink-0 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="p-5 pt-2 space-y-5 border-t border-white/40 bg-white/20">
          {children}
          {showFiles && <FileGallery sectionKey={sectionKey} />}
        </div>
      )}
    </div>
  );

  // If block system is enabled (has dynamic props), wrap with admin controls
  if (isAdmin && onDuplicate && onMoveUp && onMoveDown) {
    return (
      <AdminControls
        blockId={block?.id ?? sectionKey}
        onDuplicate={onDuplicate}
        onDelete={handleDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        showAddOptions={!!onAddBlock}
      >
        {sectionContent}
      </AdminControls>
    );
  }

  return sectionContent;
}

// A list of nested sections (e.g. lessons, custom sub-items)
export function DynamicSubList({
  listKey,
  itemPrefix,
  itemDefaultTitle,
  addLabel,
  defaultItems = [],
}: {
  listKey: string;
  itemPrefix: string;
  itemDefaultTitle: (label: string) => string;
  addLabel: string;
  defaultItems?: { id: string; label: string }[];
}) {
  const { items, add, remove } = useList(listKey, defaultItems);
  const { isAdmin } = useAuth();
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-3">
      {items.map((it, index) => (
        <DynamicSubListItem
          key={it.id}
          item={it}
          itemPrefix={itemPrefix}
          itemDefaultTitle={itemDefaultTitle}
          onDelete={() => remove(it.id)}
          index={index}
          total={items.length}
        />
      ))}
      {isAdmin && (
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={addLabel}
            className="flex-1 rounded-xl border border-violet-300/70 bg-white/70 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <button
            onClick={() => {
              if (draft.trim()) {
                add(draft.trim());
                setDraft("");
              }
            }}
            className="px-4 py-2 rounded-xl gradient-brand text-white shadow-md hover:shadow-lg transition flex items-center gap-1.5 font-medium"
          >
            <Plus className="w-4 h-4" /> إضافة
          </button>
        </div>
      )}
    </div>
  );
}

function DynamicSubListItem({
  item,
  itemPrefix,
  itemDefaultTitle,
  onDelete,
  index,
  total,
}: {
  item: { id: string; label: string };
  itemPrefix: string;
  itemDefaultTitle: (label: string) => string;
  onDelete: () => void;
  index: number;
  total: number;
}) {
  const { isAdmin } = useAuth();

  const sectionContent = (
    <Section
      sectionKey={`${itemPrefix}::${item.id}`}
      defaultTitle={itemDefaultTitle(item.label)}
      onDelete={onDelete}
    />
  );

  // For sub-list items, we provide simplified admin controls
  if (isAdmin) {
    return (
      <AdminControls
        blockId={item.id}
        onDuplicate={() => {
          // Could implement duplicate for sub-items
        }}
        onDelete={onDelete}
        onMoveUp={() => {
          // Could implement reordering for sub-items
        }}
        onMoveDown={() => {}}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
        showAddOptions={false}
      >
        {sectionContent}
      </AdminControls>
    );
  }

  return sectionContent;
}
