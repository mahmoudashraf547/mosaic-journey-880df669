import { useState, type ReactNode } from "react";
import {
  Copy,
  Trash2,
  GripVertical,
  Plus,
  ChevronUp,
  ChevronDown,
  FileText,
  ImageIcon,
  LayoutGrid,
  Type,
  FolderOpen,
  List,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { BlockType } from "@/lib/page-builder-store";

interface AdminControlsProps {
  children: ReactNode;
  blockId: string;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock?: (type: BlockType) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  showAddOptions?: boolean;
  className?: string;
}

export function AdminControls({
  children,
  blockId,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp = true,
  canMoveDown = true,
  showAddOptions = true,
  className = "",
}: AdminControlsProps) {
  const { isAdmin } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);

  if (!isAdmin) {
    return <>{children}</>;
  }

  const blockTypes: { type: BlockType; label: string; icon: typeof FileText }[] = [
    { type: "section", label: "قسم جديد", icon: FolderOpen },
    { type: "card", label: "بطاقة", icon: LayoutGrid },
    { type: "upload", label: "منطقة رفع", icon: ImageIcon },
    { type: "accordion", label: "أكورديون", icon: List },
    { type: "text", label: "نص", icon: Type },
    { type: "gallery", label: "معرض", icon: ImageIcon },
  ];

  return (
    <div className={`group/admin relative ${className}`}>
      {/* Admin toolbar - visible on hover */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover/admin:opacity-100 transition-all duration-200 pointer-events-none group-hover/admin:pointer-events-auto">
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-sm shadow-xl border border-white/10">
          {/* Drag handle */}
          <div
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white cursor-grab active:cursor-grabbing"
            title="سحب للترتيب"
          >
            <GripVertical className="w-4 h-4" />
          </div>

          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Move controls */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            disabled={!canMoveUp}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            title="تحريك لأعلى"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            disabled={!canMoveDown}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            title="تحريك لأسفل"
          >
            <ChevronDown className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Duplicate button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            className="p-1.5 rounded-lg hover:bg-emerald-500/30 text-emerald-400 hover:text-emerald-300"
            title="تكرار"
          >
            <Copy className="w-4 h-4" />
          </button>

          {/* Delete button */}
          {!showDeleteConfirm ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(true);
              }}
              className="p-1.5 rounded-lg hover:bg-rose-500/30 text-rose-400 hover:text-rose-300"
              title="حذف"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                  setShowDeleteConfirm(false);
                }}
                className="px-2 py-1 rounded-lg bg-rose-500 text-white text-xs font-medium hover:bg-rose-600"
              >
                تأكيد
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(false);
                }}
                className="px-2 py-1 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </div>

      {/* The actual content */}
      <div className="group-hover/admin:ring-2 group-hover/admin:ring-violet-400/50 group-hover/admin:ring-offset-2 rounded-3xl transition-all duration-200">
        {children}
      </div>

      {/* Add new block button - shown below the block on hover */}
      {showAddOptions && onAddBlock && (
        <div className="relative h-0 opacity-0 group-hover/admin:opacity-100 group-hover/admin:h-12 transition-all duration-200 overflow-visible">
          <div className="absolute inset-x-0 top-2 flex justify-center">
            {!showAddMenu ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAddMenu(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600 text-white text-sm font-medium shadow-lg hover:bg-violet-700 transition-all hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                إضافة عنصر جديد
              </button>
            ) : (
              <div className="flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-slate-900/95 backdrop-blur-sm shadow-2xl border border-white/10">
                {blockTypes.map((bt) => {
                  const Icon = bt.icon;
                  return (
                    <button
                      key={bt.type}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddBlock(bt.type);
                        setShowAddMenu(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 text-white text-sm hover:bg-violet-500/50 transition-all"
                    >
                      <Icon className="w-4 h-4" />
                      {bt.label}
                    </button>
                  );
                })}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAddMenu(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/5 text-white/60 text-sm hover:bg-white/10"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Floating add button for empty states or page end
export function AddBlockButton({
  onAddBlock,
  label = "إضافة عنصر جديد",
}: {
  onAddBlock: (type: BlockType) => void;
  label?: string;
}) {
  const { isAdmin } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  if (!isAdmin) return null;

  const blockTypes: { type: BlockType; label: string; icon: typeof FileText }[] = [
    { type: "section", label: "قسم جديد", icon: FolderOpen },
    { type: "card", label: "بطاقة", icon: LayoutGrid },
    { type: "upload", label: "منطقة رفع", icon: ImageIcon },
    { type: "accordion", label: "أكورديون", icon: List },
    { type: "text", label: "نص", icon: Type },
    { type: "gallery", label: "معرض", icon: ImageIcon },
  ];

  return (
    <div className="relative flex justify-center py-6">
      {!showMenu ? (
        <button
          onClick={() => setShowMenu(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
        >
          <Plus className="w-5 h-5" />
          {label}
        </button>
      ) : (
        <div className="flex flex-wrap justify-center gap-2 p-4 rounded-2xl bg-slate-900/95 backdrop-blur-sm shadow-2xl border border-white/10 max-w-lg">
          <p className="w-full text-center text-white/60 text-sm mb-2">اختر نوع العنصر</p>
          {blockTypes.map((bt) => {
            const Icon = bt.icon;
            return (
              <button
                key={bt.type}
                onClick={() => {
                  onAddBlock(bt.type);
                  setShowMenu(false);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-violet-500/50 transition-all"
              >
                <Icon className="w-4 h-4" />
                {bt.label}
              </button>
            );
          })}
          <button
            onClick={() => setShowMenu(false)}
            className="w-full mt-2 px-4 py-2 rounded-xl bg-white/5 text-white/60 hover:bg-white/10"
          >
            إلغاء
          </button>
        </div>
      )}
    </div>
  );
}
