import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { ClerkClientProvider } from '@/components/layout/ClerkClientProvider';
import { hasClerkServerKeys } from '@/lib/auth';

export const metadata = {
  title: 'CareerPilot AI — Your Personal AI Career Agent',
  description:
    'Evidence-grounded internship readiness workspace with human-in-the-loop governance for final-year CS students.',
};

export default function RootLayout({ children }) {
  const clerkEnabled = hasClerkServerKeys();

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F1E2E] antialiased">
        <ClerkClientProvider clerkEnabled={clerkEnabled}>
          <AppShell clerkEnabled={clerkEnabled}>{children}</AppShell>
        </ClerkClientProvider>
      </body>
    </html>
  );
}
