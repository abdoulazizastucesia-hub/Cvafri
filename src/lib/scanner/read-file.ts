"use client";
// Lecture d'offre dans le NAVIGATEUR : OCR (tesseract.js, français + anglais) et extraction de texte PDF (pdf.js).
// Les fichiers ne quittent jamais l'appareil : seul le texte obtenu est envoyé au serveur pour l'analyse.

export const MAX_IMAGE_MB = 10;
export const MAX_PDF_MB = 10;
export const MAX_PDF_PAGES = 6;
export type Progress = (label: string, pct: number) => void;

async function downscale(file: Blob, max = 2200): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d")!;
  ctx.filter = "grayscale(1) contrast(1.2)";
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((res) => c.toBlob((b) => res(b ?? file), "image/png"));
}

async function ocr(images: (Blob | HTMLCanvasElement)[], onProgress: Progress): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  let page = 0;
  onProgress("Préparation de la lecture (1re fois : quelques secondes)…", 2);
  const worker = await createWorker(["fra", "eng"], 1, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") onProgress(`Lecture du texte${images.length > 1 ? ` (page ${page + 1}/${images.length})` : ""}…`, Math.round(((page + m.progress) / images.length) * 100));
      else if (/load|initializ/.test(m.status)) onProgress("Chargement du moteur de lecture…", Math.round(m.progress * 10));
    },
  });
  try {
    const out: string[] = [];
    for (; page < images.length; page++) {
      const { data } = await worker.recognize(images[page]);
      out.push(data.text);
    }
    return out.join("\n\n");
  } finally {
    await worker.terminate();
  }
}

export async function imageToText(file: File, onProgress: Progress): Promise<string> {
  if (!/^image\/(jpeg|png|webp|heic|heif|bmp|gif)$/.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) throw new Error("Format non pris en charge : choisis une photo (JPG, PNG, WebP).");
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`Image trop lourde (${MAX_IMAGE_MB} Mo max).`);
  const img = await downscale(file).catch(() => file);
  return ocr([img], onProgress);
}

export async function pdfToText(file: File, onProgress: Progress): Promise<string> {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) throw new Error("Choisis un fichier PDF.");
  if (file.size > MAX_PDF_MB * 1024 * 1024) throw new Error(`PDF trop lourd (${MAX_PDF_MB} Mo max).`);
  onProgress("Ouverture du PDF…", 5);
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"; // copie de pdfjs-dist/legacy/build (même version que le paquet)
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  try {
    const pages = Math.min(doc.numPages, MAX_PDF_PAGES);
    const parts: string[] = [];
    for (let i = 1; i <= pages; i++) {
      const p = await doc.getPage(i);
      const tc = await p.getTextContent();
      let line = "";
      let lastY: number | null = null;
      const lines: string[] = [];
      for (const it of tc.items as { str: string; transform: number[]; hasEOL?: boolean }[]) {
        const y = it.transform?.[5] ?? 0;
        if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ""; }
        line += (line && !line.endsWith(" ") ? " " : "") + it.str;
        lastY = y;
        if (it.hasEOL) { lines.push(line); line = ""; lastY = null; }
      }
      lines.push(line);
      parts.push(lines.map((l) => l.trim()).filter(Boolean).join("\n"));
      onProgress(`Lecture du PDF (page ${i}/${pages})…`, 5 + Math.round((i / pages) * 60));
    }
    const text = parts.join("\n\n").trim();
    if (text.split(/\s+/).length >= 30) return text;
    // PDF scanné (image) : on passe par l'OCR, 3 pages maximum.
    const canvases: HTMLCanvasElement[] = [];
    for (let i = 1; i <= Math.min(pages, 3); i++) {
      const p = await doc.getPage(i);
      const vp = p.getViewport({ scale: 2 });
      const c = document.createElement("canvas");
      c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext("2d")!, viewport: vp }).promise;
      canvases.push(c);
    }
    return ocr(canvases, onProgress);
  } finally {
    await doc.destroy();
  }
}
