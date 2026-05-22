import { PortfolioFile } from "@/lib/portfolio-files";
import { DocxPreviewModal } from "./DocxPreviewModal";
import { PdfPreviewModal } from "./PdfPreviewModal";

export function FilePreviewRenderer({ file, children }: { file: PortfolioFile; children: React.ReactNode }) {
  const isPdf = file.mime === "application/pdf";
  const isDocx =
    file.mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    /\.docx$/i.test(file.name);

  if (isPdf) {
    return <PdfPreviewModal url={file.url}>{children}</PdfPreviewModal>;
  }

  if (isDocx) {
    return <DocxPreviewModal url={file.url}>{children}</DocxPreviewModal>;
  }

  return <>{children}</>;
}
