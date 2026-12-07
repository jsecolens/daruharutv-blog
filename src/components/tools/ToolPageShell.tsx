import Link from 'next/link';
import AdUnit from '@/components/AdUnit';

export interface RelatedLink {
  title: string;
  href: string;
}

export default function ToolPageShell({
  title,
  subtitle,
  tool,
  guide,
  related,
}: {
  title: string;
  subtitle: string;
  tool: React.ReactNode;
  guide: React.ReactNode;
  related: RelatedLink[];
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-blue-600">홈</Link>
        <span className="mx-2">›</span>
        <Link href="/tools" className="hover:text-blue-600">취업 도구</Link>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{title}</h1>
        <p className="text-gray-600">{subtitle}</p>
      </header>

      {tool}

      <AdUnit adSlot="8294951272" className="my-10" />

      <article className="prose">{guide}</article>

      {related.length > 0 && (
        <section className="mt-12 border-t border-gray-200 pt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">함께 읽으면 좋은 글</h2>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="text-blue-700 hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/tools" className="text-sm text-gray-600 hover:text-blue-600">
              ← 다른 취업 도구 보기
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
