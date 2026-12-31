'use client';

import { useState } from 'react';

type StickerProps = {
  slug: string;
  commonName: string;
  scientificName: string;
  status: string;
};

type StickerDef = {
  id: 'badge' | 'card' | 'phrase' | 'poster';
  title: string;
  subtitle: string;
};

const STICKERS: StickerDef[] = [
  { id: 'badge', title: 'Sello circular', subtitle: 'WhatsApp / Stories' },
  { id: 'card', title: 'Tarjeta NOM-059', subtitle: 'Datos clave' },
  { id: 'phrase', title: 'Frase activista', subtitle: 'Yo protejo a...' },
  { id: 'poster', title: 'Postal oscura', subtitle: 'Feed / X / IG' },
];

function getAccentColor(status: string) {
  const s = status.toLowerCase();
  if (s.includes('peligro')) return '#ef4444'; // Rojo PAM
  if (s.includes('amenazada') || s.includes('protección')) return '#f59e0b'; // Ámbar
  return '#a3a3a3'; // Neutro
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY;
}

function generateStickerBlob(
  id: StickerDef['id'],
  { commonName, scientificName, status }: StickerProps
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return resolve(null);

    const accent = getAccentColor(status);

    ctx.clearRect(0, 0, size, size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (id === 'badge') {
      // Fondo transparente con sello circular
      ctx.beginPath();
      ctx.arc(540, 540, 460, 0, Math.PI * 2);
      ctx.fillStyle = '#0a0a0a';
      ctx.fill();
      ctx.lineWidth = 22;
      ctx.strokeStyle = accent;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(540, 540, 420, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('PAM · MÉXICO', 540, 320);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 84px sans-serif';
      drawWrappedText(ctx, commonName.toUpperCase(), 540, 500, 700, 92);

      ctx.fillStyle = '#d4d4d4';
      ctx.font = 'italic 40px sans-serif';
      ctx.fillText(scientificName, 540, 680);

      ctx.fillStyle = accent;
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(status.toUpperCase(), 540, 760);
    }

    if (id === 'card') {
      // Tarjeta redondeada
      ctx.fillStyle = '#171717';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.roundRect(90, 220, 900, 640, 64);
      ctx.fill();
      ctx.stroke();

      // Etiqueta superior
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(240, 280, 600, 76, 38);
      ctx.fill();

      ctx.fillStyle = '#0a0a0a';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(status.toUpperCase(), 540, 320);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 82px sans-serif';
      drawWrappedText(ctx, commonName, 540, 490, 780, 90);

      ctx.fillStyle = '#a3a3a3';
      ctx.font = 'italic 44px sans-serif';
      ctx.fillText(scientificName, 540, 650);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('Protección Animal México · PAM.XYZ', 540, 770);
    }

    if (id === 'phrase') {
      // Sticker tipo burbuja activista
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(80, 270, 920, 540, 72);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 16;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText('YO PROTEJO A', 540, 385);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 90px sans-serif';
      drawWrappedText(ctx, commonName.toUpperCase(), 540, 530, 780, 98);

      ctx.fillStyle = '#0a0a0a';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText('#PAM  ·  #FaunaDeMéxico', 540, 725);
    }

    if (id === 'poster') {
      // Postal cuadrada oscura
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, size, 28);
      ctx.fillRect(0, size - 28, size, 28);

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText('PROTECCIÓN ANIMAL MÉXICO', 540, 170);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 96px sans-serif';
      drawWrappedText(ctx, commonName, 540, 440, 860, 108);

      ctx.fillStyle = '#a3a3a3';
      ctx.font = 'italic 46px sans-serif';
      ctx.fillText(scientificName, 540, 650);

      ctx.fillStyle = accent;
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(`ESTATUS: ${status.toUpperCase()}`, 540, 760);

      ctx.fillStyle = '#525252';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('PAM.XYZ', 540, 930);
    }

    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export default function AnimalStickers(props: StickerProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = async (id: StickerDef['id']) => {
    setDownloading(id);
    try {
      const blob = await generateStickerBlob(id, props);
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pam-${props.slug}-${id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5 space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-white">Stickers para redes sociales</h2>
        <p className="text-xs text-neutral-400">
          Descarga cualquiera de los 4 stickers en PNG (1080×1080) para Instagram, WhatsApp o X.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {STICKERS.map((s) => (
          <div
            key={s.id}
            className="rounded-xl bg-neutral-950 border border-neutral-800 p-3 flex flex-col justify-between gap-3"
          >
            <div>
              <p className="text-xs font-semibold text-white">{s.title}</p>
              <p className="text-[11px] text-neutral-500">{s.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(s.id)}
              disabled={downloading === s.id}
              className="w-full rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-60 py-1.5 text-[11px] font-semibold text-white transition-colors"
            >
              {downloading === s.id ? 'Generando...' : 'Descargar PNG'}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}