import type { Lang } from '../../lib/routes'

const openprojects = ['OpenProjects', 'openprojects']
const society = ['AI Society', 'ai-society']
const peak = ['Peak', 'peak']
const browser = ['MCP Browser', 'mcp-browser']

export function resume(lang: Lang) {
  const t = (en: string, zh: string) => lang === 'zh' ? zh : en
  return {
    skills: [
      { name: t('TypeScript and React', 'TypeScript 与 React'), where: [openprojects, [t('recipe editor', '食谱编辑器'), 'recipe-collaboration-editor-demo-with-velt']] },
      { name: 'Python', where: [society, peak, browser] },
      { name: t('AI agents and MCP', 'AI 智能体与 MCP'), where: [openprojects, browser] },
      { name: t('Speech, search and local models', '语音、搜索与本地模型'), where: [peak, society] },
      { name: t('Embedded C++ and CAD', '嵌入式 C++ 与 CAD'), where: [peak, ['Split Alice', 'split-alice']] },
    ],
    jobs: [
      {
        company: 'Wolf Advanced Technology', from: '2025-01', to: '2025-04',
        role: t('Software engineer, co-op.', '软件工程师（实习）：'),
        work: t('Internal tools, firmware test harnesses and automated embedded builds.', '开发内部工具和固件测试框架，实现嵌入式软件自动构建。'),
      },
      {
        company: 'Covr-AI', from: null, to: '2025-07',
        role: t('Cofounder and software engineer.', '联合创始人兼软件工程师：'),
        work: t('With my team, a tool that drafts a cover letter from a job posting and a résumé.', '和团队共同开发求职信生成器，根据职位描述和简历撰写求职信。'),
      },
      {
        company: 'Ericsson', from: '2024-01', to: '2024-04',
        role: t('Software developer, co-op.', '软件开发工程师（实习）：'),
        work: t('Contributed to network orchestration services and added observability.', '参与网络编排服务的开发，并增加可观测性支持。'),
      },
      {
        company: 'OpenText', from: '2023-09', to: '2023-12',
        role: t('Automation analyst, co-op.', '自动化分析师（实习）：'),
        work: t('Python pipelines for quality assurance and data validation.', '用 Python 编写质量保证和数据校验流程。'),
      },
      {
        company: 'CRA', from: '2022-01', to: '2022-04',
        role: t('IT analyst developer, co-op.', 'IT 分析开发员（实习）：'),
        work: t('Internal web tools, dashboards and scheduled reports.', '开发内部网页工具、仪表板和定时报表。'),
      },
    ],
  }
}
