import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

/**
 * Owner-written Markdown (product descriptions, policy pages). Raw HTML is ignored, so nothing
 * typed in the admin can inject scripts. Internal links use client-side navigation.
 */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-store", className)}>
      <ReactMarkdown
        skipHtml
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
          h1: ({ children }) => <h2>{children}</h2>,
          img: () => null,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
