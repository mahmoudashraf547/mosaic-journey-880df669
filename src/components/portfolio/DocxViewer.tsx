import { useEffect, useState } from "react";
import { mammoth } from "mammoth";

export function DocxViewer({ url }: { url: string }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;

    const fetchAndRender = async () => {
      try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setHtml(result.value);
      } catch (error) {
        console.error("Error rendering DOCX file:", error);
        setHtml("<p>Error rendering document</p>");
      }
    };

    fetchAndRender();
  }, [url]);

  return (
    <div
      className="prose prose-sm max-w-none p-4 bg-white h-full overflow-auto"
      dangerouslySetInnerHTML={{ __html: html ?? "" }}
    />
  );
}
