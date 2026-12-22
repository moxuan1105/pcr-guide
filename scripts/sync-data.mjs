import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rawDir = path.join(root, 'data', 'raw')
const outDir = path.join(root, 'docs', '.vitepress', 'data')
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; pcr-guide-sync)' }

const TW_TO_CN = [
  ['劇情活動', '剧情活动'], ['復刻劇情活動', '复刻剧情活动'], ['復刻', '复刻'],
  ['轉蛋', '扭蛋'], ['獎勵', '奖励'], ['體力', '体力'], ['裝備', '装备'],
  ['強化', '强化'], ['活動', '活动'], ['預告', '预告'], ['舉辦', '举办'],
  ['期間', '期间'], ['專用', '专用'], ['開花', '开花'], ['競技場', '竞技场'],
  ['戰隊競賽', '战队竞赛'], ['競賽', '竞赛'], ['聖跡', '圣迹'], ['神殿', '神殿'],
  ['調查', '调查'], ['主線', '主线'], ['維修', '维护'], ['登入', '登录'],
  ['任務', '任务'], ['祭典', '祭典'], ['夏日', '夏日'], ['新年', '新年'],
  ['蘭德索爾盃', '兰德索尔杯'], ['時', '时'], ['間', '间'], ['後', '后'],
  ['前', '前'], ['無', '无'], ['與', '与'], ['個', '个'], ['點', '点'],
  ['數', '数'], ['聲', '声'], ['優', '优'], ['異', '异'], ['輪', '轮'],
  ['蒼', '苍'], ['歸', '归'], ['龍', '龙'], ['飛', '飞'], ['習', '习'],
  ['觀', '观'], ['險', '险'], ['護', '护'],
]

function toSimplified(text) {
  if (typeof text !== 'string') return text
  let out = text
  for (const [from, to] of TW_TO_CN) out = out.split(from).join(to)
  return out
}

async function exists(file) { try { await access(file); return true } catch { return false } }

async function fetchText(url, timeout = 25000) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeout) })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.text()
}

async function fetchJson(url, timeout = 15000) {
  return JSON.parse(await fetchText(url, timeout))
}

const RARITY_LABEL = { 1: '1★', 2: '2★', 3: '3★' }
const LIMITED_LABEL = { 0: '常驻', 1: '限定', 2: 'FES' }
const SIXSTAR_LABEL = { 中: '国服六星', 日: '日服六星', 否: '未开六星' }
const WEAPON_LABEL = { 中中: '国服二专', 中日: '中专日二', 中否: '国服专武', 日否: '日服专武', 否否: '无专武' }

function decodeEntities(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
}

function parseWikiCharacters(html) {
  const units = []
  const blockRe = /<div class="unit-icon[^>]*>([\s\S]*?)<\/div>\s*<\/div>/g
  const blocks = [...html.matchAll(/<div class="unit-icon[^>]*>/g)]
  for (const open of blocks) {
    const tag = open[0]
    const params = {}
    for (const m of tag.matchAll(/data-param(\d+)="([^"]*)"/g)) params[m[1]] = m[2]
    const tail = html.slice(open.index, open.index + 2000)
    const link = tail.match(/<a href="([^"]+)" title="([^"]+)"/)
    const img = tail.match(/<img[^>]+src="([^"]+)"[^>]*>/)
    const name = params['13'] || (link ? decodeEntities(link[2]) : '')
    if (!name) continue
    const avatar = img ? decodeEntities(img[1]) : ''
    units.push({
      id: units.length,
      name,
      rarity: Number(params['1']) || 0,
      rarityLabel: RARITY_LABEL[params['1']] || params['1'] || '',
      position: params['2'] || '',
      attackType: params['4'] || '',
      guild: params['5'] || '',
      limited: LIMITED_LABEL[params['6']] || '未知',
      sixStar: SIXSTAR_LABEL[params['8']] || params['8'] || '',
      weapon: WEAPON_LABEL[params['9']] || params['9'] || '',
      element: params['10'] || '',
      source: params['11'] || '',
      implementedCn: params['3'] === '是',
      avatarUrl: avatar,
      detailUrl: link ? new URL(decodeEntities(link[1]), 'https://wiki.biligame.com').href : '',
    })
  }
  return units
}

function growthFor(ch) {
  let rank = '9'
  let skill = '1 → 2'
  let note = '通用培养口径，按队伍需求调整'
  let priority = '中'
  if (ch.position === '前卫') {
    rank = '9 → 10'; priority = '高'; note = '前排承伤优先，专武和技能等级收益明显'
  } else if (ch.position === '中卫') {
    rank = '9'; priority = '高'; note = '主力输出位，优先升专武和主输出技能'
  } else if (ch.position === '后卫') {
    rank = '8 → 9'; skill = '1'; note = '辅助/法系位，优先保证生存与关键 buff'
  }
  if (ch.limited !== '常驻') priority = '高'
  return { rank, skill, priority, note, weapon: '专武优先' }
}

async function main() {
  await mkdir(outDir, { recursive: true })

  let characters = []
  let charSource = '本地基线'
  let charError = ''
  const cnCache = path.join(rawDir, 'characters-cn.json')
  try {
    const html = await fetchText('https://wiki.biligame.com/pcr/%E8%A7%92%E8%89%B2%E5%9B%BE%E9%89%B4', 30000)
    characters = parseWikiCharacters(html)
    if (!characters.length) throw new Error('解析到 0 个角色')
    charSource = '公主连结WIKI (wiki.biligame.com/pcr)'
    await writeFile(cnCache, JSON.stringify(characters, null, 2), 'utf8')
  } catch (err) {
    charError = err.message
    if (await exists(cnCache)) {
      characters = JSON.parse(await readFile(cnCache, 'utf8'))
      charSource = '本地基线（远程拉取失败）'
    }
  }

  const legacy = JSON.parse(await readFile(path.join(rawDir, 'characters.json'), 'utf8'))
  const details = {}
  for (const [name, detail] of Object.entries(legacy)) details[name] = detail
  function matchLegacy(name) {
    if (details[name]) return details[name]
    const hit = Object.keys(details).find((full) => full.includes(name) || name.includes(full))
    return hit ? details[hit] : null
  }

  const enriched = characters.map((ch) => ({
    ...ch,
    avatar: `/avatars/cn/${ch.id}.png`,
    legacyDetail: matchLegacy(ch.name),
  }))

  const growth = enriched.map((ch) => ({ id: ch.id, name: ch.name, position: ch.position, ...growthFor(ch) }))

  let events = []
  let eventsSource = '本地基线'
  let eventsError = ''
  const eventsFile = path.join(rawDir, 'events.json')
  try {
    const remote = await fetchJson('https://pcredivewiki.tw/static/data/event.json')
    if (Array.isArray(remote)) {
      events = remote.map((e, i) => ({
        id: i,
        name: toSimplified(e.campaign_name || ''),
        type: String(e.type || ''),
        start: String(e.start_time || '').replace(/\//g, '-'),
        end: String(e.end_time || '').replace(/\//g, '-'),
        predicted: String(e.isPredict || '0') === '1',
      }))
      eventsSource = '蘭德索爾圖書館'
      await writeFile(eventsFile, JSON.stringify(events, null, 2), 'utf8')
    }
  } catch (err) {
    eventsError = err.message
    if (await exists(eventsFile)) {
      events = JSON.parse(await readFile(eventsFile, 'utf8'))
      eventsSource = '本地基线（远程拉取失败）'
    }
  }

  const meta = {
    syncedAt: new Date().toISOString(),
    characterCount: enriched.length,
    eventCount: events.length,
    characterSource: charSource,
    charError,
    sources: {
      charactersCn: charSource,
      eventsTwJp: eventsSource,
      growth: '本站编辑口径（示例）',
      reference: 'https://pcr.satroki.tech/about',
    },
    eventsError,
    note: `国服角色来源：${charSource}；日台服活动来源：${eventsSource}。培养推荐为编辑口径示例，请以官方公告为准。`,
  }

  const teams = JSON.parse(await readFile(path.join(rawDir, 'teams.json'), 'utf8'))
  const solutions = JSON.parse(await readFile(path.join(rawDir, 'solutions.json'), 'utf8'))

  const write = (name, data) => writeFile(path.join(outDir, name), JSON.stringify(data, null, 2), 'utf8')
  await write('characters.json', enriched)
  await write('growth.json', growth)
  await write('events.json', events)
  await write('teams.json', teams)
  await write('solutions.json', solutions)
  await write('meta.json', meta)

  console.log(`[sync] 角色 ${enriched.length} 条（${charSource}），活动 ${events.length} 条（${eventsSource}）`)
  if (charError) console.log(`[sync] 国服角色拉取失败：${charError}`)
  if (eventsError) console.log(`[sync] 活动拉取失败：${eventsError}`)
}

main().catch((err) => { console.error(err); process.exit(1) })
