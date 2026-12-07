import { Metadata } from 'next';
import GpaConverter from '@/components/tools/GpaConverter';
import ToolPageShell from '@/components/tools/ToolPageShell';

export const metadata: Metadata = {
  title: '학점 변환기 (4.5 ↔ 4.3 ↔ 4.0 ↔ 100점 환산) - 다루하루TV',
  description:
    '4.5 만점, 4.3 만점, 4.0 만점, 100점 만점 학점을 서로 바로 환산해 보세요. 입사지원서 학점 환산 칸을 채울 때 쓰는 무료 학점 계산기입니다.',
  keywords: '학점 변환기, 학점 환산, 4.5 4.3 환산, 학점 100점 환산, 학점 계산기',
  alternates: {
    canonical: '/tools/gpa-converter',
  },
};

export default function GpaConverterPage() {
  return (
    <ToolPageShell
      title="🎓 학점 변환기"
      subtitle="내 학점과 만점 기준을 고르면 4.5 · 4.3 · 4.0 · 100점 만점으로 바로 바꿔 드려요."
      tool={<GpaConverter />}
      guide={
        <>
          <h2>학점 환산은 왜 필요할까?</h2>
          <p>
            학교마다 학점 만점 기준이 4.5, 4.3, 4.0 등으로 다릅니다. 그래서 입사지원서에는 &lsquo;취득 학점&rsquo;과
            &lsquo;만점 기준&rsquo;을 함께 적게 하거나, 특정 만점 기준으로 바꿔서 적으라고 하는 경우가 많아요.
          </p>

          <h2>계산 방식</h2>
          <p>
            이 도구는 가장 널리 쓰이는 단순 비례 방식으로 계산합니다. 환산 학점 = 내 학점 ÷ 내 만점 × 바꿀 만점 입니다.
            예를 들어 4.5 만점에 3.8이면 4.3 만점으로는 3.8 ÷ 4.5 × 4.3 ≈ 3.63, 100점 만점으로는 약 84.4점이에요.
          </p>

          <h2>꼭 확인할 점</h2>
          <ul>
            <li>지원하는 기관이 따로 환산표나 공식을 안내했다면 그 기준이 우선입니다.</li>
            <li>성적증명서에 학교에서 정한 100점 환산 점수가 적혀 있다면, 100점 환산 칸에는 그 숫자를 쓰는 게 일반적이에요.</li>
            <li>소수점 처리(반올림, 버림)도 공고 안내를 따르세요. 이 도구는 학점은 소수 둘째 자리, 100점 환산은 첫째 자리까지 반올림해서 보여 줍니다.</li>
          </ul>
        </>
      }
      related={[
        { title: '챗지피티로 자소서 쓰는 프롬프트 10선 (2026년 합격자들이 쓰는 공식)', href: '/post/chatgpt-cover-letter-prompts' },
        { title: '면접 1분 자기소개 템플릿: 면접관이 그 시간에 진짜로 하는 일', href: '/post/interview-1min-self-intro' },
      ]}
    />
  );
}
