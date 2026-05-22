import { useState } from "react";
import { ChevronDown, Plus, Sparkles, GraduationCap } from "lucide-react";
import { EditableText } from "./EditableText";
import { FileGallery } from "./FileGallery";
import { Section, DynamicSubList } from "./Section";
import { ContactBlock } from "./ContactBlock";
import { AdminControls, AddBlockButton } from "./AdminControls";
import { useContent } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { usePageBuilder, type Block, type BlockType } from "@/lib/page-builder-store";
import { toast } from "sonner";

interface BlockRendererProps {
  tabId: string;
  goNext?: () => void;
}

export function BlockRenderer({ tabId, goNext }: BlockRendererProps) {
  const { blocks, getBlocksForTab, addBlock, duplicateBlock, deleteBlock, moveBlock } =
    usePageBuilder();
  const { isAdmin } = useAuth();

  const tabBlocks = getBlocksForTab(tabId);

  const handleAddBlock = async (type: BlockType, afterIndex?: number) => {
    const config = getDefaultConfig(type);
    await addBlock(tabId, type, config);
    toast.success("تم إضافة العنصر بنجاح");
  };

  const handleDuplicate = async (blockId: string) => {
    await duplicateBlock(blockId);
    toast.success("تم تكرار العنصر بنجاح");
  };

  const handleDelete = async (blockId: string) => {
    await deleteBlock(blockId);
    toast.success("تم حذف العنصر");
  };

  const handleMove = async (blockId: string, direction: "up" | "down") => {
    await moveBlock(blockId, direction);
  };

  if (tabBlocks.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-violet-700/60 mb-6">لا توجد عناصر في هذا التبويب بعد</p>
        <AddBlockButton
          onAddBlock={(type) => handleAddBlock(type)}
          label="إضافة أول عنصر"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tabBlocks.map((block, index) => (
        <DynamicBlock
          key={block.id}
          block={block}
          index={index}
          total={tabBlocks.length}
          onDuplicate={() => handleDuplicate(block.id)}
          onDelete={() => handleDelete(block.id)}
          onMoveUp={() => handleMove(block.id, "up")}
          onMoveDown={() => handleMove(block.id, "down")}
          onAddBlock={(type) => handleAddBlock(type, index)}
          goNext={goNext}
        />
      ))}

      {isAdmin && (
        <AddBlockButton
          onAddBlock={(type) => handleAddBlock(type)}
          label="إضافة عنصر جديد"
        />
      )}
    </div>
  );
}

interface DynamicBlockProps {
  block: Block;
  index: number;
  total: number;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock: (type: BlockType) => void;
  goNext?: () => void;
}

function DynamicBlock({
  block,
  index,
  total,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  goNext,
}: DynamicBlockProps) {
  const { isAdmin } = useAuth();

  // Special handling for hero section
  if (block.config.isHero) {
    return (
      <HeroBlock
        block={block}
        goNext={goNext}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
      />
    );
  }

  // Special handling for contact section
  if (block.config.isContact) {
    return (
      <ContactSectionBlock
        block={block}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
      />
    );
  }

  // Special handling for lesson plans container
  if (block.config.isLessonPlans) {
    return (
      <LessonPlansBlock
        block={block}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
      />
    );
  }

  // Special handling for cards container (reflective papers)
  if (block.config.isCardsContainer) {
    return (
      <CardsContainerBlock
        block={block}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={index > 0}
        canMoveDown={index < total - 1}
      />
    );
  }

  // Standard section block
  return (
    <Section
      sectionKey={`block::${block.id}`}
      defaultTitle={block.config.title ?? "قسم جديد"}
      defaultOpen={block.config.defaultOpen ?? false}
      showFiles={block.config.showFiles ?? true}
      block={block}
      onDuplicate={onDuplicate}
      onDelete={onDelete}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      onAddBlock={onAddBlock}
      canMoveUp={index > 0}
      canMoveDown={index < total - 1}
    >
      <EditableText
        k={`block::${block.id}::body`}
        defaultValue="اكتب المحتوى هنا..."
        as="p"
        multiline
        className="text-violet-800/90 leading-relaxed"
      />
    </Section>
  );
}

// Hero block component
function HeroBlock({
  block,
  goNext,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp,
  canMoveDown,
}: {
  block: Block;
  goNext?: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock: (type: BlockType) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const { isAdmin } = useAuth();

  const heroContent = (
    <section className="relative overflow-hidden rounded-[2.5rem] glass-strong p-8 sm:p-14 text-center">
      <div className="absolute top-0 left-0 w-40 h-40 rounded-full bg-gradient-to-br from-blue-200 to-violet-200 blur-3xl opacity-60" />
      <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full bg-gradient-to-br from-violet-200 to-pink-200 blur-3xl opacity-60" />
      <div className="relative space-y-4 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-violet-700">
          <Sparkles className="w-3.5 h-3.5" /> ملف الإنجاز الإلكتروني
        </div>
        <EditableText
          k={`block::${block.id}::title`}
          defaultValue="ملف الإنجاز"
          as="h1"
          className="text-4xl sm:text-6xl font-black gradient-text leading-tight tracking-tight"
        />
        <EditableText
          k={`block::${block.id}::subtitle`}
          defaultValue="للطالب المعلم: ريّان النبهاني"
          as="h2"
          className="text-xl sm:text-2xl font-semibold text-violet-800"
        />
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full gradient-brand text-white text-sm font-semibold shadow-md">
          <GraduationCap className="w-4 h-4" />
          <EditableText
            k={`block::${block.id}::major`}
            defaultValue="التربية الفنية"
            as="span"
            className="text-white"
          />
        </div>
        <EditableText
          k={`block::${block.id}::welcome`}
          defaultValue="مرحبًا بكم في رحلتي التدريسية — مساحة تجمع بين الإبداع الفني والممارسة التربوية، توثّق نموّي المهني وتعكس فلسفتي في تعليم الفن."
          as="p"
          multiline
          className="max-w-2xl mx-auto text-violet-800/90 leading-relaxed pt-4"
        />
        <EditableText
          k={`block::${block.id}::intro`}
          defaultValue="يضمّ هذا الملف خططًا تدريسية، أوراقًا تأمّلية، مشاريع طلابية، وأدلّة على تطوّري المهني خلال التربية الميدانية."
          as="p"
          multiline
          className="max-w-2xl mx-auto text-violet-700/80 text-sm"
        />
        {goNext && (
          <button
            onClick={goNext}
            className="mt-4 inline-flex items-center gap-2 px-7 py-3 rounded-2xl gradient-brand text-white font-semibold shadow-xl hover:shadow-2xl hover-lift"
          >
            ادخل إلى بقية الملف
          </button>
        )}
      </div>
    </section>
  );

  if (isAdmin) {
    return (
      <AdminControls
        blockId={block.id}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
      >
        {heroContent}
      </AdminControls>
    );
  }

  return heroContent;
}

// Contact section block
function ContactSectionBlock({
  block,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp,
  canMoveDown,
}: {
  block: Block;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock: (type: BlockType) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const { isAdmin } = useAuth();

  const contactContent = (
    <div className="space-y-6">
      <ContactBlock />
      <Section
        sectionKey={`block::${block.id}::extra`}
        defaultTitle="ملفات / مرفقات إضافية"
      />
    </div>
  );

  if (isAdmin) {
    return (
      <AdminControls
        blockId={block.id}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
      >
        {contactContent}
      </AdminControls>
    );
  }

  return contactContent;
}

// Lesson plans block with dynamic sublists
function LessonPlansBlock({
  block,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp,
  canMoveDown,
}: {
  block: Block;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock: (type: BlockType) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const { isAdmin } = useAuth();
  const { items: grades, add: addGrade, remove: removeGrade } = useDynamicGrades(block.id);
  const [newGrade, setNewGrade] = useState("");

  const lessonContent = (
    <div className="glass rounded-3xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-violet-900">الخطط التدريسية</h3>
      </div>

      <div className="space-y-4">
        {grades.map((grade) => (
          <div key={grade.id} className="rounded-2xl bg-white/40 p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-violet-800">{grade.label}</p>
              {isAdmin && (
                <button
                  onClick={() => {
                    if (confirm("حذف هذا الصف؟")) removeGrade(grade.id);
                  }}
                  className="text-rose-500 hover:text-rose-600 text-sm"
                >
                  حذف الصف
                </button>
              )}
            </div>
            <DynamicSubList
              listKey={`block::${block.id}::${grade.id}::list`}
              itemPrefix={`block::${block.id}::${grade.id}::lesson`}
              itemDefaultTitle={(l) => `الدرس: ${l}`}
              addLabel="اسم الدرس..."
              defaultItems={[{ id: `${grade.id}-1`, label: "الدرس الأول" }]}
            />
          </div>
        ))}

        {isAdmin && (
          <div className="flex gap-2 pt-2">
            <input
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
              placeholder="اسم الصف الجديد (مثال: الصف الثامن)..."
              className="flex-1 rounded-xl border border-violet-300/70 bg-white/70 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            <button
              onClick={() => {
                if (newGrade.trim()) {
                  addGrade(newGrade.trim());
                  setNewGrade("");
                }
              }}
              className="px-4 py-2 rounded-xl gradient-brand text-white shadow-md hover:shadow-lg transition flex items-center gap-1.5 font-medium"
            >
              <Plus className="w-4 h-4" /> إضافة صف
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (isAdmin) {
    return (
      <AdminControls
        blockId={block.id}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
      >
        {lessonContent}
      </AdminControls>
    );
  }

  return lessonContent;
}

// Cards container for reflective papers style layout
function CardsContainerBlock({
  block,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddBlock,
  canMoveUp,
  canMoveDown,
}: {
  block: Block;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddBlock: (type: BlockType) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const { isAdmin } = useAuth();
  const { items: cards, add: addCard, remove: removeCard } = useDynamicCards(block.id);

  const cardsContent = (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-violet-600 mb-2">
            الأوراق التأمّلية
          </p>
          <h3 className="text-2xl sm:text-3xl font-black gradient-text">
            <EditableText
              k={`block::${block.id}::container-title`}
              defaultValue={block.config.title ?? "3 أوراق تأمّلية تمهيدية"}
              as="span"
            />
          </h3>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {cards.map((card, idx) => (
          <Section
            key={card.id}
            sectionKey={`block::${block.id}::card::${card.id}`}
            defaultTitle={card.label}
            defaultOpen={false}
            onDelete={isAdmin ? () => removeCard(card.id) : undefined}
          >
            <EditableText
              k={`block::${block.id}::card::${card.id}::body`}
              defaultValue="اكتب هنا ملخّصًا للورقة التأمّلية، أو ارفع ملف الورقة كاملًا."
              as="p"
              multiline
              className="text-violet-800/90 text-sm"
            />
          </Section>
        ))}
      </div>

      {isAdmin && (
        <button
          onClick={() => addCard(`ورقة تأمّلية ${cards.length + 1}`)}
          className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl gradient-brand text-white shadow-md hover:shadow-lg transition font-medium"
        >
          <Plus className="w-4 h-4" /> إضافة ورقة جديدة
        </button>
      )}
    </div>
  );

  if (isAdmin) {
    return (
      <AdminControls
        blockId={block.id}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onAddBlock={onAddBlock}
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
      >
        {cardsContent}
      </AdminControls>
    );
  }

  return cardsContent;
}

// Helper hooks for dynamic sublists
function useDynamicGrades(blockId: string) {
  const { get, set } = useContent();
  const key = `block::${blockId}::grades`;
  const raw = get(key, "");
  const defaultGrades = [
    { id: "grade6", label: "خطط دروس الصف السادس" },
    { id: "grade7", label: "خطط دروس الصف السابع" },
  ];

  let items: { id: string; label: string }[];
  try {
    items = raw ? JSON.parse(raw) : defaultGrades;
  } catch {
    items = defaultGrades;
  }

  const save = (next: { id: string; label: string }[]) => set(key, JSON.stringify(next));

  return {
    items,
    add: (label: string) => save([...items, { id: crypto.randomUUID(), label }]),
    remove: (id: string) => save(items.filter((i) => i.id !== id)),
  };
}

function useDynamicCards(blockId: string) {
  const { get, set } = useContent();
  const key = `block::${blockId}::cards`;
  const raw = get(key, "");
  const defaultCards = [
    { id: "card1", label: "الورقة التأمّلية 1" },
    { id: "card2", label: "الورقة التأمّلية 2" },
    { id: "card3", label: "الورقة التأمّلية 3" },
  ];

  let items: { id: string; label: string }[];
  try {
    items = raw ? JSON.parse(raw) : defaultCards;
  } catch {
    items = defaultCards;
  }

  const save = (next: { id: string; label: string }[]) => set(key, JSON.stringify(next));

  return {
    items,
    add: (label: string) => save([...items, { id: crypto.randomUUID(), label }]),
    remove: (id: string) => save(items.filter((i) => i.id !== id)),
  };
}

// Default config for new blocks
function getDefaultConfig(type: BlockType) {
  switch (type) {
    case "section":
      return { title: "قسم جديد", defaultOpen: true, showFiles: true };
    case "card":
      return { title: "بطاقة جديدة", defaultOpen: false, showFiles: false };
    case "upload":
      return { title: "منطقة رفع", defaultOpen: true, showFiles: true };
    case "accordion":
      return { title: "أكورديون جديد", defaultOpen: false, showFiles: false };
    case "portfolio-item":
      return { title: "عنصر معرض أعمال", defaultOpen: false, showFiles: true };
    case "text":
      return { title: "نص", defaultOpen: true, showFiles: false };
    case "gallery":
      return { title: "معرض صور", defaultOpen: true, showFiles: true };
    case "dynamic-list":
      return { title: "قائمة ديناميكية", defaultOpen: true, showFiles: false };
    default:
      return { title: "عنصر جديد", defaultOpen: false, showFiles: true };
  }
}
