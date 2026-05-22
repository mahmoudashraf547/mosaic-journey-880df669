import { useState, type ReactNode } from "react";
import { ChevronDown, Trash2, Plus } from "lucide-react";
import { EditableText } from "./EditableText";
import { FileGallery } from "./FileGallery";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { EditWrapper } from "./EditWrapper";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type Props = {
  sectionKey: string;
  defaultTitle: string;
  description?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onDelete?: () => void;
  showFiles?: boolean;
};

export function Section({
  sectionKey,
  defaultTitle,
  description,
  children,
  defaultOpen = false,
  onDelete,
  showFiles = true,
}: Props) {
  const { get } = useContent();
  const { isAdmin } = useAuth();
  const hidden = get(`${sectionKey}::hidden`) === "1";
  const [open, setOpen] = useState(defaultOpen);
  const { set } = useContent();

  if (hidden) return null;

  return (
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
              defaultValue={defaultTitle}
              as="h3"
              className="text-lg sm:text-xl font-bold text-violet-900"
            />
            {description && (
              <p className="text-sm text-violet-700/70 mt-0.5">{description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ChevronDown className={`w-5 h-5 text-violet-600 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="p-5 pt-2 space-y-5 border-t border-white/40 bg-white/20">
          {children}
          {showFiles && <FileGallery sectionKey={sectionKey} />}
        </div>
      )}
    </div>
  );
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
  const { items, add, remove, move } = useList(listKey, defaultItems);
  const { isAdmin } = useAuth();
  const [draft, setDraft] = useState("");

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      move(oldIndex, newIndex);
    }
  };

  return (
    <div className="space-y-3">
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map((it) => (
            <SortableItem key={it.id} id={it.id} onDelete={() => remove(it.id)}>
              <Section
                sectionKey={`${itemPrefix}::${it.id}`}
                defaultTitle={itemDefaultTitle(it.label)}
                onDelete={() => remove(it.id)}
              />
            </SortableItem>
          ))}
        </SortableContext>
      </DndContext>

      {isAdmin && (
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={addLabel}
            className="flex-1 rounded-xl border border-violet-300/70 bg-white/70 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <button
            onClick={() => { if (draft.trim()) { add(draft.trim()); setDraft(""); } }}
            className="px-4 py-2 rounded-xl gradient-brand text-white shadow-md hover:shadow-lg transition flex items-center gap-1.5 font-medium"
          ><Plus className="w-4 h-4" /> إضافة</button>
        </div>
      )}
    </div>
  );
}

function SortableItem({ id, children, onDelete }: { id: string; children: React.ReactNode; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <EditWrapper onDelete={onDelete} onDrag={listeners}>
        {children}
      </EditWrapper>
    </div>
  );
}
