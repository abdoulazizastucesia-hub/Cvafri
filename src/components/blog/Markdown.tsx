import type { ReactNode } from "react";

/** Rendu Markdown minimal (titres, listes, gras, citations, code) — sans dépendance externe. */
export function Markdown({ source }: { source: string }) {
  const blocks = splitBlocks(source);
  return (
    <div className="space-y-5 text-[15.5px] leading-relaxed text-ink-secondary sm:text-[16px] sm:leading-[1.7]">
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}

type Block =
  | { type: "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "quote"; lines: string[] }
  | { type: "code"; text: string };

function splitBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").trim().split("\n");
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (line.startsWith("```")) {
      i += 1;
      const buf: string[] = [];
      while (i < lines.length && !lines[i].startsWith("```")) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      out.push({ type: "code", text: buf.join("\n") });
      continue;
    }
    if (line.startsWith("## ")) {
      out.push({ type: "h2", text: line.slice(3).trim() });
      i += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      out.push({ type: "h3", text: line.slice(4).trim() });
      i += 1;
      continue;
    }
    if (line.startsWith("> ")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      out.push({ type: "quote", lines: buf });
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ""));
        i += 1;
      }
      out.push({ type: "ol", items });
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2));
        i += 1;
      }
      out.push({ type: "ul", items });
      continue;
    }
    const buf: string[] = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      buf.push(lines[i]);
      i += 1;
    }
    out.push({ type: "p", text: buf.join(" ") });
  }
  return out;
}

function isBlockStart(line: string) {
  return (
    line.startsWith("## ") ||
    line.startsWith("### ") ||
    line.startsWith("- ") ||
    line.startsWith("> ") ||
    line.startsWith("```") ||
    /^\d+\.\s/.test(line)
  );
}

function Block({ block }: { block: Block }) {
  if (block.type === "h2") {
    return <h2 className="!mt-10 scroll-mt-28 text-[20px] font-extrabold tracking-[-0.02em] text-ink sm:text-[22px]">{inline(block.text)}</h2>;
  }
  if (block.type === "h3") {
    return <h3 className="!mt-7 text-[17px] font-bold tracking-[-0.015em] text-ink sm:text-[18px]">{inline(block.text)}</h3>;
  }
  if (block.type === "ul") {
    return (
      <ul className="ml-1 list-disc space-y-2 pl-5 marker:text-primary">
        {block.items.map((it, i) => (
          <li key={i}>{inline(it)}</li>
        ))}
      </ul>
    );
  }
  if (block.type === "ol") {
    return (
      <ol className="ml-1 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-primary">
        {block.items.map((it, i) => (
          <li key={i}>{inline(it)}</li>
        ))}
      </ol>
    );
  }
  if (block.type === "quote") {
    return (
      <blockquote className="rounded-2xl border border-line bg-white px-4 py-4 text-[14.5px] leading-relaxed text-ink sm:px-5">
        {block.lines.map((l, i) =>
          l.trim() ? (
            <p key={i} className={i ? "mt-2" : undefined}>
              {inline(l)}
            </p>
          ) : (
            <br key={i} />
          )
        )}
      </blockquote>
    );
  }
  if (block.type === "code") {
    return (
      <pre className="overflow-x-auto rounded-2xl border border-line bg-[#1B1630] px-4 py-4 font-mono text-[12.5px] leading-relaxed text-white/90 sm:text-[13px]">
        <code>{block.text}</code>
      </pre>
    );
  }
  if (block.type === "p") {
    return <p>{inline(block.text)}</p>;
  }
  return null;
}

/** Gras **…**, italique *…*, et `code` inline. */
function inline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) nodes.push(<strong key={key++} className="font-semibold text-ink">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("*")) nodes.push(<em key={key++}>{tok.slice(1, -1)}</em>);
    else nodes.push(<code key={key++} className="rounded bg-primary-muted px-1.5 py-0.5 font-mono text-[13px] text-primary-deep">{tok.slice(1, -1)}</code>);
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
