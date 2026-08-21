import type { Metadata } from 'next';
import './globals.css';
import { AuthShell } from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Do Vakil | Secure AI Negotiation Workspace',
  description: 'Authenticated live voice negotiation between Recovery and Advocate AI agents grounded by policy RAG and supervised in real time.'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <AuthShell>{children}</AuthShell>
      </body>
    </html>
  );
}
