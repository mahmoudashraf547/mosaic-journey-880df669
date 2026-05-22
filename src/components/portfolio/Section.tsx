import { useState, type ReactNode } from "react";
import {
  ChevronDown, Trash2, Plus, GripVertical, Eye, EyeOff, Copy
} from "lucide-react";
import { EditableText } from "./EditableText";
import { FileGallery } from "./FileGallery";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext, useSortable, verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";

type SectionProps = {
  sectionKey: string;
  defaultTitle: string;
  description?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onDelete?: () => void;
  onDuplicate?: () => void;
  showFiles?: boolean;
  dragHandleProps?: any;
};

function SectionAdminControls({
  sectionKey,
  onDelete,
  onDuplicate,
  dragHandleProps,
}: {
  sectionKey: string;
  onDelete?: () => void;
  onDuplicate?: () => void;
  dragHandleProps?: any;
}) {
  const { get, set } = useContent();
  const isHidden = get(`${sectionKey}::hidden`) === "1";

  return (
    <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10 opacity-0 group-hover/section:opacity-100 transition-opacity duration-200 bg-white/50 backdrop-blur-sm rounded-lg p-1">
      {dragHandleProps && (
        <button {...dragHandleProps} className="cursor-grab active:cursor-grabbing p-1.5 text-violet-600 hover:bg-violet-100 rounded-md">
          <GripVertical className="w-4 h-4" />
        </button>
      )}
      <button
        onClick={() => set(`${sectionKey}::hidden`, isHidden ? "0" : "1")}
        title={isHidden ? "إظهار" : "إخفاء"}
        className="p-1.5 text-violet-600 hover:bg-violet-100 rounded-md">
        {isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
      </button>
      {onDuplicate && (
        <button onClick={onDuplicate} title="تكرار" className="p-1.5 text-violet-600 hover:bg-violet-100 rounded-md">
          <Copy className="w-4 h-4" />
        </button>
      )}
      {onDelete && (
        <button onClick={onDelete} title="حذف" className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-md">
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function Section({
  sectionKey,
  defaultTitle,
  description,
  children,
  defaultOpen = false,
  onDelete,
  onDuplicate,
  showFiles = true,
  dragHandleProps,
}: SectionProps) {
  const { get } = useContent();
  const { isAdmin } = useAuth();
  const isHidden = get(`${sectionKey}::hidden`) === "1";
  const [isOpen, setOpen] = useState(defaultOpen);

  if (isHidden && !isAdmin) return null;

  return (
    <div
      className={cn(
        "group/section relative rounded-3xl overflow-hidden transition-all duration-300 animate-fade-up",
        isOpen ? "bg-white/60 shadow-lg" : "bg-white/40 hover:bg-white/60",
        isHidden ? "opacity-50 grayscale" : ""
      )}
    >
      {isAdmin && <SectionAdminControls {...{ sectionKey, onDelete, onDuplicate, dragHandleProps }} />}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 p-5 text-right transition-colors"
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-2 h-10 rounded-full bg-gradient-to-b from-violet-400 to-indigo-500 shrink-0" />
          <div className="flex-1 min-w-0 text-right" onClick={(e) => isAdmin && e.stopPropagation()}>
            <EditableText
              k={`${sectionKey}::title`}
              defaultValue={defaultTitle}
              as="h3"
              className="text-lg sm:text-xl font-bold text-violet-950"
            />
            {description && <p className="text-sm text-violet-700/80 mt-0.5">{description}</p>}
          </div>
        </div>
        <ChevronDown
          className={cn(
            "w-6 h-6 text-violet-500 transition-transform duration-300",
            isOpen ? "rotate-180" : ""
          )}
        />
      </button>

      {isOpen && (
        <div className="px-5 pb-5 pt-2 space-y-5 border-t border-violet-200/50">
          {children}
          {showFiles && <FileGallery sectionKey={sectionKey} />}
        </div>
      )}
    </div>
  );
}

// A sortable list of nested sections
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
  const { items, add, remove, move, duplicate } = useList(listKey, defaultItems);
  const { isAdmin } = useAuth();
  const [draft, setDraft] = useState("");

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      move(oldIndex, newIndex);
    }
  };

  return (
    <div className="space-y-4">
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          {items.map((it) => (
            <SortableSection
              key={it.id}
              sectionId={it.id}
              sectionKey={`${itemPrefix}::${it.id}`}
              defaultTitle={itemDefaultTitle(it.label)}
              onDelete={() => remove(it.id)}
              onDuplicate={() => duplicate(it.id)}
            />
          ))}
        </SortableContext>
      </DndContext>

      {isAdmin && (
        <div className="flex gap-2 p-2 bg-violet-50/50 rounded-2xl border border-violet-200/50">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={addLabel}
            className="flex-1 rounded-xl border-transparent bg-white/70 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition"
          />
          <button
            onClick={() => { if (draft.trim()) { add(draft.trim()); setDraft(""); } }}
            className="px-5 py-2.5 rounded-xl bg-violet-600 text-white shadow-md hover:bg-violet-700 transition flex items-center gap-2 font-semibold text-sm"
          ><Plus className="w-4 h-4" /> إضافة</button>
        </div>
      )}
    </div>
  );
}

function SortableSection({ sectionId, ...props }: SectionProps & { sectionId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: sectionId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Section {...props} dragHandleProps={{ ...attributes, ...listeners }} />
    </div>
  );
}
