import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useList } from "@/lib/portfolio-store";
import { Section } from "./Section";
import { ContactBlock } from "./ContactBlock";
import { EditableText } from "./EditableText";


function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
    return (
        <div className="mb-10 animate-fade-up text-center">
            <EditableText k={`${eyebrow}::eyebrow`} defaultValue={eyebrow} as="p" className="text-sm font-semibold tracking-widest text-violet-600 mb-2" />
            <EditableText k={`${eyebrow}::title`} defaultValue={title} as="h2" className="text-3xl sm:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600 leading-tight mb-3" />
            {subtitle && <EditableText k={`${eyebrow}::subtitle`} defaultValue={subtitle} as="p" className="max-w-2xl mx-auto text-violet-700/80 leading-relaxed" />}
        </div>
    );
}

const COMPONENT_MAP: { [key: string]: React.FC<any> } = {
    'Section': Section,
    'Contact': ContactBlock,
};

function SortableComponent({ item, onDelete, onDuplicate }: { item: any, onDelete: () => void, onDuplicate: () => void }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
    };

    const Component = COMPONENT_MAP[item.type];

    if (!Component) return <div className="text-red-500">Unknown component type: {item.type}</div>;

    return (
        <div ref={setNodeRef} style={style}>
            <Component
                sectionKey={`${item.props.listKey}::${item.id}`}
                defaultTitle={item.props.defaultTitle}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
                dragHandleProps={{...attributes, ...listeners}}
                {...item.props}
            />
        </div>
    );
}

export function ContentPage({ pageKey, title, eyebrow, subtitle }: { pageKey: string, title: string, eyebrow: string, subtitle?: string }) {
    const listKey = `page::${pageKey}::components`;
    const { items, add, remove, move, duplicate } = useList(listKey, []);
    const { isAdmin } = useAuth();
    const [showAdd, setShowAdd] = useState(false);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = items.findIndex((i) => i.id === active.id);
            const newIndex = items.findIndex((i) => i.id === over.id);
            move(oldIndex, newIndex);
        }
    };

    const addComponent = (type: string, props = {}) => {
        const newComponent = {
            type,
            props: {
                listKey,
                defaultTitle: 'قسم جديد',
                ...props
            }
        };
        add(newComponent);
        setShowAdd(false);
    };

    return (
        <div className="space-y-8">
            <PageHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={items} strategy={verticalListSortingStrategy}>
                    <div className="space-y-6">
                        {items.map((item) => (
                            <SortableComponent
                                key={item.id}
                                item={item}
                                onDelete={() => remove(item.id)}
                                onDuplicate={() => duplicate(item.id)}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>
            {isAdmin && (
                <div className="mt-8 flex justify-center">
                    {!showAdd ? (
                        <button
                            onClick={() => setShowAdd(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-semibold shadow-lg hover:scale-105 transition-transform"
                        >
                            <Plus className="w-5 h-5" /> إضافة مكون جديد
                        </button>
                    ) : (
                        <div className="w-full max-w-md p-4 bg-white/70 backdrop-blur-sm border border-violet-200/50 rounded-2xl shadow-lg">
                            <p className="font-semibold text-center text-violet-800 mb-3">اختر نوع المكون</p>
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={() => addComponent('Section')} className="p-4 text-center bg-violet-100 hover:bg-violet-200 rounded-xl font-medium text-violet-800">قسم محتوى</button>
                                <button onClick={() => addComponent('Contact')} className="p-4 text-center bg-violet-100 hover:bg-violet-200 rounded-xl font-medium text-violet-800">نموذج تواصل</button>
                            </div>
                            <button onClick={() => setShowAdd(false)} className="w-full mt-4 text-sm text-violet-600 hover:underline">إلغاء</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
