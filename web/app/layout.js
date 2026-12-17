import './globals.css';

export const metadata = { title: 'MetaQuest EPP', description: 'Capacitacion en EPP con realidad mixta' };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
