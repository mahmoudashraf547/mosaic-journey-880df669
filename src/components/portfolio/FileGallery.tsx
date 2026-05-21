import { useRef, useState } from "react";
import { Upload, FileText, Image as ImageIcon, Film, FileType2, Download, Trash2, Eye, X, Loader2 } from "lucide-react";
import { useFiles, type PortfolioFile } from "@/lib/portfolio-files";
import { useAuth } from "@/lib/auth";
import { PdfThumb } from "./PdfThumb";
import { toast } from "sonner";

function iconFor(mime: string | null) {
  if (!mime) return <FileText className="w-6 h-6" />;
  if (mime.startsWith("image/")) return <ImageIcon className="w-6 h-6" />;
  if (mime.startsWith("video/")) return <Film className="w-6 h-6" />;
  if (mime === "application/pdf") return <FileType2 className="w-6 h-6" />;
  return <FileText className="w-6 h-6" />;
}

function PreviewModal({ file, onClose }: { file: PortfolioFile; onClose: () => void }) {
  const isImage = file.mime?.startsWith("image/");
  const isVideo = file.mime?.startsWith("video/");
  const isPdf = file.mime === "application/pdf";
  const [pdfLoading, setPdfLoading] = useState(isPdf);
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-violet-950/70 backdrop-blur-md p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-l from-violet-50 to-indigo-50">
          <h3 className="font-semibold text-violet-900 truncate">{file.name}</h3>
          <div className="flex items-center gap-2">
            <a href={file.url} target="_blank" rel="noreferrer" download
              className="p-2 rounded-lg hover:bg-violet-100 text-violet-700" title="تنزيل">
              <Download className="w-5 h-5" />
            </a>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-violet-100 text-violet-700">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-slate-50 relative">
          {isImage && <img src={file.url} alt={file.name} className="w-full h-auto" />}
          {isVideo && <video src={file.url} controls className="w-full max-h-[75vh]" />}
          {isPdf && (
            <>
              {pdfLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80 z-10">
                  <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
                  <p className="text-sm text-violet-700">جاري تحميل ملف PDF...</p>
                </div>
              )}
              <iframe
                src={`${file.url}#toolbar=1&view=FitH`}
                title={file.name}
                className="w-full h-[80vh]"
                onLoad={() => setPdfLoading(false)}
              />
            </>
          )}
          {!isImage && !isVideo && !isPdf && (
            <div className="p-10 text-center text-muted-foreground">
              <p className="mb-4">لا يمكن معاينة هذا النوع من الملفات مباشرةً.</p>
              <a href={file.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 text-white">
                <Download className="w-4 h-4" /> تنزيل الملف
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FileGallery({ sectionKey }: { sectionKey: string }) {
  const { files, upload, remove } = useFiles(sectionKey);
  const { isAdmin } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<PortfolioFile | null>(null);

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setBusy(true);
    try {
      for (const f of Array.from(list)) {
        if (f.size > 50 * 1024 * 1024) {
          toast.error(`الملف ${f.name} أكبر من 50 ميجابايت`);
          continue;
        }
        await upload(f);
      }
      toast.success("تم رفع الملفات بنجاح");
    } catch (e: any) {
      toast.error(e?.message ?? "تعذّر رفع الملف");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {isAdmin && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
          className={`relative rounded-2xl border-2 border-dashed transition-all p-6 text-center cursor-pointer
            ${dragOver ? "border-violet-500 bg-violet-100/60" : "border-violet-300/70 bg-white/40 hover:bg-white/70"}`}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept="image/*,video/*,application/pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <div className="flex flex-col items-center gap-2 text-violet-700">
            <div className="p-3 rounded-full gradient-brand text-white shadow-lg">
              <Upload className="w-6 h-6" />
            </div>
            <p className="font-semibold">{busy ? "جاري الرفع..." : "اسحب وأفلت الملفات هنا أو انقر للاختيار"}</p>
            <p className="text-xs text-violet-600/80">PDF · صور · فيديو · Word · PowerPoint</p>
          </div>
        </div>
      )}

      {files.length === 0 ? (
        <div className="text-center text-sm text-muted-foreground py-6 italic">
          لا توجد ملفات بعد — هذه مساحة جاهزة لرفع محتواك.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((f) => {
            const isImage = f.mime?.startsWith("image/");
            const isPdf = f.mime === "application/pdf";
            return (
              <PdfCard key={f.id} file={f} isImage={!!isImage} isPdf={isPdf} isAdmin={isAdmin} onPreview={() => setPreview(f)} onDelete={() => { if (confirm("حذف الملف؟")) remove(f); }} iconFor={iconFor} />
            );
          })}
        </div>
      )}

      {preview && <PreviewModal file={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

function PdfCard({ file, isImage, isPdf, isAdmin, onPreview, onDelete, iconFor }: {
  file: PortfolioFile; isImage: boolean; isPdf: boolean; isAdmin: boolean;
  onPreview: () => void; onDelete: () => void; iconFor: (m: string | null) => any;
}) {
  const [pages, setPages] = useState<number | null>(null);
  return (
    <div className="glass rounded-2xl overflow-hidden hover-lift group transition-transform">
      <button
        onClick={onPreview}
        className="block w-full h-40 bg-gradient-to-br from-violet-100 to-indigo-100 overflow-hidden relative cursor-pointer"
      >
        {isImage ? (
          <img src={file.url} alt={file.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : isPdf ? (
          <PdfThumb url={file.url} onPages={setPages} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-violet-500 scale-150">{iconFor(file.mime)}</div>
        )}
        <div className="absolute inset-0 bg-violet-900/0 group-hover:bg-violet-900/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="px-3 py-1.5 rounded-lg bg-white/90 text-violet-700 text-xs font-semibold flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> عرض
          </span>
        </div>
      </button>
      <div className="p-3 space-y-2">
        <p className="text-sm font-medium truncate" title={file.name}>{file.name}</p>
        {isPdf && pages != null && (
          <p className="text-xs text-violet-600/80">{pages} صفحة</p>
        )}
        <div className="flex gap-1.5">
          <button onClick={onPreview} className="flex-1 text-xs px-2 py-1.5 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-700 flex items-center justify-center gap-1">
            <Eye className="w-3.5 h-3.5" /> معاينة
          </button>
          <a href={file.url} target="_blank" rel="noreferrer" download
            className="text-xs px-2 py-1.5 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-700 flex items-center gap-1">
            <Download className="w-3.5 h-3.5" />
          </a>
          {isAdmin && (
            <button onClick={onDelete} className="text-xs px-2 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
