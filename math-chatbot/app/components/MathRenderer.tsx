"use client";

import { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

interface MathRendererProps {
  content: string;
}

export default function MathRenderer({ content }: MathRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = "";

    const parts = content.split(/(\$\$[\s\S]+?\$\$|\$[^\$]+?\$)/g);

    parts.forEach((part) => {
      if (part.startsWith("$$") && part.endsWith("$$")) {
        const math = part.slice(2, -2);
        const span = document.createElement("div");
        span.className = "my-2";
        try {
          katex.render(math, span, {
            displayMode: true,
            throwOnError: false,
          });
        } catch (e) {
          span.textContent = part;
        }
        container.appendChild(span);
      } else if (part.startsWith("$") && part.endsWith("$")) {
        const math = part.slice(1, -1);
        const span = document.createElement("span");
        try {
          katex.render(math, span, {
            displayMode: false,
            throwOnError: false,
          });
        } catch (e) {
          span.textContent = part;
        }
        container.appendChild(span);
      } else {
        const textNode = document.createTextNode(part);
        container.appendChild(textNode);
      }
    });
  }, [content]);

  return <div ref={containerRef} className="whitespace-pre-wrap" />;
}
