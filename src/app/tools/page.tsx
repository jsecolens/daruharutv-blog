import { Metadata } from 'next';
import Link from 'next/link';
import { tools } from '@/lib/tools';

export const metadata: Metadata = {
  title: '취업 준비 도구 모음 - 다루하루TV',
  description: '자소서 글자수 세기, 1분 자기소개 타이머, 학점 변환기 등 취업 준비에 바로 쓰는 무료 도구 모음입니다.',
  alternates: {
    canonical: '/tools',
  },
};

export default function ToolsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">🧰 취업 준비 도구</h1>
        <p className="text-lg text-gray-600">
          자소서부터 면접 연습까지, 준비하면서 자주 필요한 것들을 모았어요.
        </p>
        <p className="text-sm text-gray-500 mt-2">
          모든 도구는 브라우저 안에서만 동작하고, 입력한 내용은 어디에도 전송되지 않습니다.
        </p>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.href}
            className="block bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md hover:border-blue-300 transition-all"
          >
            <div className="text-4xl mb-3">{tool.icon}</div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">{tool.name}</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{tool.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
