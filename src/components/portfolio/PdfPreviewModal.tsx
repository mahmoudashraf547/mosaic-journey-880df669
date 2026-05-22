import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { PdfViewer } from "./PdfViewer";
import { Button } from "../ui/button";

export function PdfPreviewModal({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-[800px] h-[90vh] p-0 bg-transparent border-0">
        <PdfViewer url={url} />
      </DialogContent>
    </Dialog>
  );
}