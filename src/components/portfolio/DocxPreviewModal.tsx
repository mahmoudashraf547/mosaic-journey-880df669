import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { DocxViewer } from "./DocxViewer";

export function DocxPreviewModal({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[800px] h-[90vh] p-0">
        <DocxViewer url={url} />
      </DialogContent>
    </Dialog>
  );
}
