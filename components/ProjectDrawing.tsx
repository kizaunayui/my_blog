import styles from './ProjectDrawing.module.css'

const scheduling = 'hospital-internal-logistics-robot-coordination-platform'
const planning = 'hospital-smart-logistics-path-planning-dispatch-software'

// Schematic illustrations. Grid coordinates are projected onto the same isometric plane.
type Point = [number, number]

function project([x, y]: Point) {
  return [160 + (x - y) * 20, 20 + (x + y) * 10]
}

function Route({ points, color }: { points: Point[]; color: string }) {
  return (
    <g stroke={color} strokeLinejoin="round">
      <polyline points={points.map(project).join(' ')} fill="none" strokeWidth="2.5" />
      {[points[0], points[points.length - 1]].map((point, i) => {
        const [x, y] = project(point)
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <ellipse rx="8" ry="4" fill="var(--paper)" />
            <ellipse rx="4" ry="2" fill={color} />
            {i === 1 && <path d="M0 -3v-15m-3 3 3-3 3 3" fill="none" strokeWidth="1.5" />}
          </g>
        )
      })}
    </g>
  )
}

function Block({ at, height }: { at: Point; height: number }) {
  const [x, y] = project(at)
  return (
    <g transform={`translate(${x},${y})`} stroke="#84949f" strokeWidth=".8" strokeLinejoin="round">
      <path d={`M-15 0v-${height}l15 7.5v${height}Z`} fill="#303a43" />
      <path d={`M15 0v-${height}l-15 7.5v${height}Z`} fill="#1c262f" />
      <path transform={`translate(0,-${height})`} d="M0 -7.5 15 0 0 7.5 -15 0Z" fill="#43505a" />
    </g>
  )
}

const grid = Array.from({ length: 8 }, (_, i) => i)

export default function ProjectDrawing({ slug }: { slug: string }) {
  if (slug !== scheduling && slug !== planning) return null
  const multi = slug === scheduling
  const blocks: Point[] = multi
    ? [
        [1, 1],
        [2, 1],
        [5, 2],
        [1, 4],
        [4, 4],
        [6, 5],
        [3, 6],
      ]
    : [
        [3, 1],
        [3, 2],
        [3, 3],
        [5, 3],
        [1, 5],
        [4, 5],
        [5, 5],
        [6, 5],
      ]

  return (
    <svg className={styles.drawing} viewBox="0 0 320 180" fill="none" aria-hidden="true">
      <g stroke="#84949f" strokeOpacity=".35" strokeWidth=".8">
        {grid.map((i) => (
          <path key={i} d={`M${project([i, 0])}l-140 70M${project([0, i])}l140 70`} />
        ))}
      </g>
      {multi ? (
        <>
          <Route
            points={[
              [0, 5],
              [2, 5],
              [2, 3],
              [6, 3],
              [6, 1],
            ]}
            color="#efc88c"
          />
          <Route
            points={[
              [1, 2],
              [4, 2],
              [4, 0],
              [6, 0],
            ]}
            color="#87c2d0"
          />
          <Route
            points={[
              [4, 7],
              [4, 6],
              [5, 6],
              [5, 4],
              [7, 4],
            ]}
            color="#b5a8d8"
          />
        </>
      ) : (
        <>
          <path d="M40 80l140 70 100-50" stroke="#9babb6" strokeDasharray="4 4" />
          <Route
            points={[
              [0, 6],
              [0, 4],
              [4, 4],
              [4, 2],
              [7, 2],
              [7, 1],
            ]}
            color="#efc88c"
          />
        </>
      )}
      {blocks.map((point, i) => (
        <Block key={i} at={point} height={multi ? 11 : 6 + (i % 3) * 4} />
      ))}
    </svg>
  )
}
