import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CHECKLIST ENGENHARIA',
  description: 'Acompanhamento de projetos CELESC e COOP'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
