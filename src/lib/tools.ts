export interface Tool {
  slug: string;
  href: string;
  icon: string;
  name: string;
  description: string;
}

export const tools: Tool[] = [
  {
    slug: 'character-count',
    href: '/tools/character-count',
    icon: '✍️',
    name: '자소서 글자수 세기 & 1분 자기소개 타이머',
    description: '공백 포함·제외, 바이트까지 한 번에. 문항별로 저장하고, 쓴 글을 말하면 몇 초 걸리는지도 계산해 줘요.',
  },
  {
    slug: 'gpa-converter',
    href: '/tools/gpa-converter',
    icon: '🎓',
    name: '학점 변환기',
    description: '4.5 · 4.3 · 4.0 · 100점 만점 학점을 서로 바꿔 줘요. 지원서 학점 환산 칸 채울 때 쓰세요.',
  },
  {
    slug: 'recruitment',
    href: '/recruitment',
    icon: '🔍',
    name: '대학 교직원 채용 공고 검색',
    description: '전국 사립대학교 채용 공고 게시판을 지역별로 모아 바로 들어갈 수 있어요.',
  },
];
