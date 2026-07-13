// src/app/layout.tsx
/**
 * @fileOverview Absolute Root Shell (Static Optimized).
 * Refactored into a minimal pass-through node to prevent "Hydration Lock"
 * when nested layouts also define html and body tags.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
