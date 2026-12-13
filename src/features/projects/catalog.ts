import type { CollectionEntry } from 'astro:content'
type Project = CollectionEntry<'projects'>['data']
type Entry = CollectionEntry<'projects'>
export const tracks = ['ai','software','hardware','web'] as const
export const labels = {
  en: { ai:'AI', hardware:'Hardware', software:'Software', web:'Web' },
  zh: { ai:'AI', hardware:'硬件', software:'软件', web:'网站' },
}
// Shown larger in the list. Agents, AI systems and developer tools come first.
export const major = ['openprojects','ai-society','peak','mcp-browser','job-agent','leos-opencode','gpu-worker']
// Names that fit beside a note on the timeline.
const short: Record<string,[string,string]> = {
  'leos-opencode': ['OpenCode fork','OpenCode 分支'],
  'photo-bot': ['Photo Bot','Photo Bot'],
  'split-alice': ['Split Alice','Split Alice'],
  'circuit-expression-calculator': ['Circuit calculator','逻辑电路'],
  'recipe-collaboration-editor-demo-with-velt': ['Recipe demo','食谱协作'],
  compsci: ['CS club site','计算机社'],
  'film-club': ['Film Club','电影社'],
  arduino: ['Arduino robots','Arduino 机器人'],
  boxvisualizer: ['BoxVisualizer','BoxVisualizer'],
  chessengine: ['ChessEngine','ChessEngine'],
  mikustudio: ['Miku Studio','Miku Studio'],
  'mips-emulator': ['MIPS Emulator','MIPS 模拟器'],
  pyfloat: ['PyFloat','PyFloat'],
}
export const slug = (id: string) => id.replace(/^zh\//,'')
export const milestone = (p: Project) => p.end || p.start || ''
export const types = (p: Project) => p.types.map(t => labels[p.lang][t]).join(' · ')
export function period({start,end,lang,dateLabel}: Project) {
  const zh = lang === 'zh'
  function format(value: string) {
    if (value === 'ongoing') return zh ? '至今' : 'Present'
    if (value.length === 4) return value
    return new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en', {
      month:'short', year:'numeric', timeZone:'UTC',
    }).format(new Date(value + '-01'))
  }
  if (!start && !end) return zh ? '日期未知' : 'Undated'
  if (start && !end) return (zh ? '记录于 ' : 'Recorded ') + format(start)
  const range = [...new Set([start,end])].filter((d): d is string => !!d).map(format).join(' – ')
  return dateLabel ? dateLabel + (zh ? '：' : ', ') + range : range
}

const month = (value: string) => Number(value.slice(0,4)) * 12 + Number(value.slice(5,7) || 1) - 1

/**
 * Places each dated project on a shared month axis. Busy years get wider columns.
 * A project sits in its first type's track, in the first lane where its bar and name both fit.
 */
export function arrange(entries: Entry[]) {
  const width = 640 // narrowest board that shows the timeline
  const gap = 12
  const dated = entries.filter(e => e.data.start || e.data.end).map(({id,data}) => {
    const from = month((data.start || data.end)!)
    const to = data.end === 'ongoing' ? Infinity : month(data.end || data.start!) + 1
    const name = short[slug(id)]?.[data.lang === 'zh' ? 1 : 0] ?? data.title
    return { id, data, from, to, name }
  })
  const first = Math.floor(Math.min(...dated.map(d => d.from)) / 12)
  const last = Math.floor(Math.max(...dated.map(d => Number.isFinite(d.to) ? d.to - 1 : d.from)) / 12)
  const years = Array.from({length:last - first + 1}, (_,i) => {
    const year = first + i
    const busy = dated.filter(d => [d.from, d.to - 1].some(m => Math.floor(m / 12) === year)).length
    return { year, weight: .35 + .18 * busy ** 1.4 }
  })
  const total = years.reduce((sum,y) => sum + y.weight,0)
  function at(value: number) {
    const year = Math.min(Math.floor(value / 12), last + 1)
    const before = years.filter(y => y.year < year).reduce((sum,y) => sum + y.weight,0)
    const current = years.find(y => y.year === year)
    return (before + (current ? current.weight * (value - year * 12) / 12 : 0)) / total
  }
  const order = (id: string) => (major.slice(0,3).indexOf(slug(id)) + 1) || 9
  const rows = tracks.map(type => {
    const lanes: [number,number][][] = []
    const clips = dated.filter(d => d.data.types[0] === type)
      .sort((a,b) => order(a.id) - order(b.id) || b.to - a.to || a.from - b.from)
      .map(d => {
        const left = at(d.from)
        const right = Math.max(at(Math.min(d.to,(last + 1) * 12)), left + 14 / width)
        const text = [...d.name].reduce((sum,c) => sum + (c.charCodeAt(0) > 255 ? 14 : 7.4),0) / width
        const side = text + 18 / width <= right - left ? 'in' : right + text + 8 / width <= 1 ? 'after' : 'before'
        const span: [number,number] = [
          left - (side === 'before' ? text : 0) - gap / width, right + (side === 'after' ? text : 0) + gap / width,
        ]
        let lane = lanes.findIndex(used => used.every(([a,b]) => span[1] <= a || span[0] >= b))
        if (lane < 0) lane = lanes.push([]) - 1
        lanes[lane].push(span)
        return { ...d, left, width:right - left, side, lane, open:d.data.end === 'ongoing' }
      })
    return { type, lanes:lanes.length, clips }
  })
  return { years, rows }
}
