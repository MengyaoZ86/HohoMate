const profileRules = [
  { pattern: /python/i, value: '喜欢或正在使用 Python' },
  { pattern: /英国|uk|london|留学/i, value: '有英国学习或求职背景' },
  { pattern: /求职|简历|面试|job|interview/i, value: '正在准备求职和面试' },
  { pattern: /前端|react|typescript/i, value: '关注 React 和 TypeScript 前端开发' }
];

export function extractProfile(existing: string[], text: string) {
  const next = new Set(existing);
  for (const rule of profileRules) {
    if (rule.pattern.test(text)) next.add(rule.value);
  }
  return Array.from(next).slice(0, 8);
}
