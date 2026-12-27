const symbols = new Map([
  ['随笔', 'M3 21 9 15M4 20l2-10 9-5 4 4-5 9zM15 5l2-2 4 4-2 2M9 13a2 2 0 1 0 4 0 2 2 0 1 0-4 0'],
  ['项目研究', 'M8 3h8m-6 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14q2-2 4 0t4 0'],
  ['学习笔记', 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15M6 9l2 .5M6 13l2 .5'],
  [
    '软件著作权',
    'M5 3h10l4 4v5M5 3v17h6m3-17v5h5M8 9h2m-2 4h3m2 3a4 4 0 1 0 8 0 4 4 0 1 0-8 0m2 1 1.5 1.5L19 15',
  ],
  [
    '强化学习',
    'M4 10a8 8 0 0 1 14-4l2 2m0-5v5h-5M20 14a8 8 0 0 1-14 4l-2-2m0 5v-5h5M10 9l5 3-5 3z',
  ],
  ['动画', 'M3 9h18v11H3zM3 9l-1-4 18-3 1 4zM7 5l2 3m4-4 2 3m-5 5 5 2.5-5 2.5z'],
  [
    '音乐',
    'M9 18V5l11-2v13M9 9l11-2M9 18a3.4 2.7 0 1 1-6.8 0 3.4 2.7 0 1 1 6.8 0M20 16a3.4 2.7 0 1 1-6.8 0 3.4 2.7 0 1 1 6.8 0',
  ],
  ['分布式优化', 'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4M5 16v-4h14v4'],
  [
    '工艺拓扑',
    'M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 6h6M7.5 9l3 6m3 0 3-6',
  ],
])

export default function TopicMark({ topic }: { topic: string }) {
  return (
    <svg
      aria-hidden="true"
      className="topic-mark"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d={symbols.get(topic) ?? 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17'} />
    </svg>
  )
}
