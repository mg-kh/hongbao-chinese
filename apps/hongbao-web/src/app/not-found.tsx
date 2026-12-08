import Link from "next/link";
import "@/fonts/misans.css";
import "@/app/[locale]/globals.css";

// Last-resort 404 for requests that never get a valid locale: unmatched URLs
// the proxy matcher skips (e.g. /unknown.txt) and an unknown [locale] value
// rejected in [locale]/layout.tsx. The passthrough app/layout.tsx renders no
// <html>, so this page brings its own document, with no locale, Mantine or
// intl provider: plain markup, bilingual copy. Localized 404s live in
// [locale]/not-found.tsx.
export default function GlobalNotFound() {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <title>404 - Page not found | Hong Bao</title>
      </head>
      <body className="min-h-full flex items-center justify-center p-6">
        <main className="flex max-w-md flex-col items-center gap-4 text-center">
          <p className="bg-linear-to-r from-red-500 to-rose-900 bg-clip-text text-8xl font-extrabold leading-none tracking-tight text-transparent">
            404
          </p>
          <h1 className="text-2xl font-bold">Page not found</h1>
          <p className="text-gray-500">စာမျက်နှာ မတွေ့ပါ</p>
          <p className="text-gray-500">
            Sorry, we couldn&apos;t find the page you&apos;re looking for.
          </p>
          <div className="mt-2 flex gap-3">
            <Link
              href="/mm"
              className="rounded-md bg-linear-to-r from-red-500 to-rose-900 px-4 py-2 font-semibold text-white"
            >
              ပင်မစာမျက်နှာ
            </Link>
            <Link
              href="/en"
              className="rounded-md border border-gray-300 px-4 py-2 font-semibold"
            >
              Go to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
