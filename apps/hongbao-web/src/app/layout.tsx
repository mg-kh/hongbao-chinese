// Passthrough root layout. The real document lives in [locale]/layout.tsx;
// this one exists so app/not-found.tsx can catch notFound() thrown there
// (unknown locale) and requests that match no route at all.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
