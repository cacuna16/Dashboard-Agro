import { triggerDownload } from "./csv";

/**
 * Export the first <svg> found inside a container to a PNG, with no third-party
 * dependency. The SVG is serialized, rasterized on a canvas at 2× for crisp
 * output, and downloaded.
 */
export async function exportSvgToPng(
  container: HTMLElement,
  filename = "grafico.png",
  background = "#ffffff",
) {
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("No se encontró un gráfico para exportar.");

  const clone = svg.cloneNode(true) as SVGSVGElement;
  const rect = svg.getBoundingClientRect();
  const width = rect.width || 800;
  const height = rect.height || 480;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  const data = new XMLSerializer().serializeToString(clone);
  const svg64 = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`;

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible.");
  ctx.scale(scale, scale);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  await new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      resolve();
    };
    img.onerror = () => reject(new Error("No se pudo rasterizar el gráfico."));
    img.src = svg64;
  });

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, filename);
      resolve();
    }, "image/png");
  });
}
