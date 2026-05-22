import { useAuth } from "@/lib/auth";
import { GripVertical, Trash2 } from "lucide-react";

export function EditWrapper({ children, onDelete, onDrag }: 
  { children: React.ReactNode; onDelete: () => void; onDrag?: any })
{
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="relative group">
      {children}
      <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
        {onDrag && <div {...onDrag} className="cursor-grab p-2"><GripVertical className="w-4 h-4" /></div>}
        <button
          onClick={onDelete}
          className="p-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-600"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
