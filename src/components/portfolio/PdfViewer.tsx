import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

export function PdfViewer({ url }: { url: string }) {
  const [numPages, setNumPages] = useState<number>();

  useEffect(() => {
    // pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    (async () => {
      // we can use a CDN to host the worker
      pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    })();
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
  }

  return (
    <Document
      loading={
        <div className="w-full h-full flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-violet-400" />
        </div>
      }
      onLoadSuccess={onDocumentLoadSuccess}
      onLoadError={(e) => console.log("onLoadError", e)}
      onSourceError={(e) => console.log("onSourceError", e)}
      file={url}
      className="h-full w-full"
    >
      {Array.from(new Array(numPages), (el, index) => (
        <Page
          key={`page_${index + 1}`}
          pageNumber={index + 1}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          className="w-full"
          width={800}
        />
      ))}
    </Document>
  );
}