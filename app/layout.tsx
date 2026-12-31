import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PAM | Protección Animal México',
  description: 'Activa tu cubo de madera en realidad aumentada y conoce especies en peligro de extinción.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <script
          type="importmap"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              imports: {
                three: 'https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.module.js',
                'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.157.0/examples/jsm/',
                'mindar-image-three':
                  'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js',
              },
            }),
          }}
        />
      </head>
      <body className="bg-neutral-950 text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}