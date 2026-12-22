<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import characters from '../../data/characters.json'
import teams from '../../data/teams.json'
import SiteFooter from './SiteFooter.vue'

type Ch = (typeof characters)[number]
type Team = (typeof teams)[number]
const STORAGE_KEY = 'pcr-guide-mybox'

function loadBox(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw) as number[])
  } catch { /* ignore */ }
  return new Set()
}

const owned = ref<Set<number>>(loadBox())
const query = ref('')
const view = ref<'all' | 'owned'>('all')
const teamMode = ref<'popular' | 'box'>('popular')
const importText = ref('')
const showImport = ref(false)
const toast = ref('')

watch(owned, (v) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...v])) } catch { /* ignore */ }
}, { deep: true })

const nameToChar = new Map<string, Ch>()
for (const ch of characters) nameToChar.set(ch.name, ch)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return characters.filter((ch) => {
    if (view.value === 'owned' && !owned.value.has(ch.id)) return false
    if (!q) return true
    return ch.name.toLowerCase().includes(q) || ch.guild.toLowerCase().includes(q)
  })
})

function toggle(id: number) {
  const next = new Set(owned.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  owned.value = next
}

function flash(msg: string) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2200)
}

function doImport() {
  const names = importText.value.split(/[\s,，、]+/).map((s) => s.trim()).filter(Boolean)
  let added = 0
  const next = new Set(owned.value)
  for (const name of names) {
    const ch = nameToChar.get(name)
    if (ch && !next.has(ch.id)) { next.add(ch.id); added++ }
  }
  owned.value = next
  importText.value = ''
  showImport.value = false
  flash(`导入完成，新增 ${added} 名角色`)
}

function exportBox() {
  const names = characters.filter((c) => owned.value.has(c.id)).map((c) => c.name)
  const text = names.join('\n')
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => flash(`已复制 ${names.length} 个角色名`)).catch(() => flash('复制失败，请手动导出'))
  } else {
    flash('当前浏览器不支持自动复制')
  }
}

function clearBox() {
  if (confirm('确定清空我的 Box 吗？')) { owned.value = new Set(); flash('已清空') }
}

function teamStatus(team: Team) {
  const have = team.members.filter((name) => {
    const ch = nameToChar.get(name)
    return ch && owned.value.has(ch.id)
  })
  const missing = team.members.filter((name) => {
    const ch = nameToChar.get(name)
    return !ch || !owned.value.has(ch.id)
  })
  return { have, missing, complete: missing.length === 0, ratio: team.members.length ? have.length / team.members.length : 0 }
}

const rankedTeams = computed(() => {
  const list = teams.map((t) => ({ team: t, ...teamStatus(t) }))
  if (teamMode.value === 'box') {
    return [...list].sort((a, b) => b.ratio - a.ratio || b.team.popularity - a.team.popularity)
  }
  return [...list].sort((a, b) => b.team.popularity - a.team.popularity)
})

const ownedCount = computed(() => owned.value.size)
</script>

<template>
  <div class="mybox">
    <div class="notice">
      勾选你拥有的角色，阵容推荐会按你的 Box 适配。数据保存在当前浏览器本地，不会上传。
    </div>

    <div class="summary">
      <div class="summary__item"><strong>{{ ownedCount }}</strong><span>已拥有角色</span></div>
      <div class="summary__item"><strong>{{ characters.length }}</strong><span>图鉴总数</span></div>
      <div class="summary__actions">
        <button class="btn" @click="showImport = !showImport">批量导入</button>
        <button class="btn" @click="exportBox">导出角色名</button>
        <button class="btn btn--ghost" @click="clearBox">清空</button>
      </div>
    </div>

    <div v-if="showImport" class="import-panel">
      <textarea v-model="importText" rows="4" placeholder="每行一个角色名，或用逗号、空格分隔；只导入图鉴中存在的角色" />
      <div class="import-panel__actions">
        <button class="btn btn--primary" @click="doImport">确认导入</button>
        <button class="btn" @click="showImport = false">取消</button>
      </div>
    </div>

    <div class="section-head">
      <h2>选择角色</h2>
      <div class="filter-row">
        <input v-model="query" class="search" type="search" placeholder="搜索角色名或公会" />
        <button class="tab" :class="{ active: view === 'all' }" @click="view = 'all'">全部</button>
        <button class="tab" :class="{ active: view === 'owned' }" @click="view = 'owned'">已拥有</button>
      </div>
    </div>

    <div v-if="filtered.length" class="grid">
      <button v-for="ch in filtered" :key="ch.id" class="unit" :class="{ owned: owned.has(ch.id) }" @click="toggle(ch.id)">
        <img :src="withBase(ch.avatar)" :alt="ch.name" />
        <span class="unit__name">{{ ch.name }}</span>
        <span class="unit__check">{{ owned.has(ch.id) ? '✓' : '+' }}</span>
      </button>
    </div>
    <p v-else class="empty">没有匹配的角色。</p>

    <section class="teams">
      <div class="section-head">
        <h2>阵容推荐</h2>
        <div class="filter-row">
          <button class="tab" :class="{ active: teamMode === 'popular' }" @click="teamMode = 'popular'">通用热门</button>
          <button class="tab" :class="{ active: teamMode === 'box' }" @click="teamMode = 'box'">按我的 Box 适配</button>
        </div>
      </div>
      <p class="teams__note">
        <template v-if="teamMode === 'popular'">经典阵容模板，按通用使用率排序，不代表当前版本强度榜。</template>
        <template v-else>按你已拥有的角色数排序，绿色为可直接组建，橙色为还缺角色。</template>
      </p>

      <div class="team-grid">
        <article v-for="entry in rankedTeams" :key="entry.team.id" class="team" :class="{ ready: entry.complete }">
          <div class="team__head">
            <h3>{{ entry.team.name }}</h3>
            <span class="team__cat">{{ entry.team.category }}</span>
          </div>
          <p class="team__desc">{{ entry.team.desc }}</p>
          <div class="team__members">
            <div v-for="name in entry.team.members" :key="name" class="member" :class="{ have: (() => { const c = nameToChar.get(name); return c && owned.has(c.id) })() }">
              <img v-if="nameToChar.get(name)" :src="withBase(nameToChar.get(name)!.avatar)" :alt="name" />
              <span>{{ name }}</span>
            </div>
          </div>
          <p class="team__status" :class="entry.complete ? 'ok' : 'warn'">
            {{ entry.complete ? '已可组建' : `拥有 ${entry.have.length}/${entry.team.members.length}，缺少：${entry.missing.join('、')}` }}
          </p>
          <p class="team__tips">{{ entry.team.tips }}</p>
          <div class="team__tags">
            <span v-for="tag in entry.team.tags" :key="tag">{{ tag }}</span>
          </div>
        </article>
      </div>
    </section>

    <div v-if="toast" class="toast">{{ toast }}</div>
    <SiteFooter />
  </div>
</template>

<style scoped>
.mybox { padding-bottom: 20px; }
.notice {
  padding: 12px 16px; margin-bottom: 20px; border-radius: 12px;
  font-size: 13px; line-height: 1.6; color: var(--vp-c-text-2);
  background: var(--pcr-soft); border: 1px solid var(--pcr-border);
}
.summary { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin-bottom: 20px; }
.summary__item { display: flex; flex-direction: column; padding: 10px 20px; border-radius: 12px; background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.summary__item strong { font-size: 24px; color: var(--pcr-accent); }
.summary__item span { font-size: 12px; color: var(--vp-c-text-2); }
.summary__actions { display: flex; gap: 8px; margin-left: auto; flex-wrap: wrap; }
.btn { padding: 8px 14px; border-radius: 10px; font-size: 13px; cursor: pointer; color: var(--vp-c-text-1); background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.btn:hover { border-color: var(--pcr-accent); }
.btn--primary { color: #fff; background: var(--pcr-accent); border-color: var(--pcr-accent); }
.btn--ghost { opacity: .75; }
.import-panel { padding: 14px; margin-bottom: 20px; border-radius: 12px; background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.import-panel textarea { width: 100%; padding: 10px; border-radius: 8px; font-size: 13px; color: var(--vp-c-text-1); background: var(--vp-c-bg); border: 1px solid var(--pcr-border); box-sizing: border-box; }
.import-panel__actions { display: flex; gap: 8px; margin-top: 10px; }
.section-head { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin: 28px 0 14px; }
.section-head h2 { margin: 0; font-size: 18px; }
.filter-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.search { padding: 8px 12px; border-radius: 10px; font-size: 13px; color: var(--vp-c-text-1); background: var(--pcr-card); border: 1px solid var(--pcr-border); outline: none; }
.search:focus { border-color: var(--pcr-accent); }
.tab { padding: 6px 14px; border-radius: 999px; font-size: 12px; cursor: pointer; color: var(--vp-c-text-2); background: var(--pcr-soft); border: 1px solid var(--pcr-border); }
.tab.active { color: #fff; background: var(--pcr-accent); border-color: var(--pcr-accent); }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; }
.unit { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 6px; border-radius: 12px; cursor: pointer; color: var(--vp-c-text-1); background: var(--pcr-card); border: 2px solid transparent; }
.unit:hover { border-color: var(--pcr-accent); }
.unit.owned { border-color: #22c55e; background: var(--pcr-soft); }
.unit img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
.unit__name { font-size: 11px; text-align: center; line-height: 1.3; }
.unit__check { position: absolute; top: 4px; right: 6px; font-size: 14px; font-weight: 700; color: var(--vp-c-text-3); }
.unit.owned .unit__check { color: #22c55e; }
.empty { color: var(--vp-c-text-2); font-size: 13px; }

.teams__note { font-size: 12px; color: var(--vp-c-text-2); margin: 0 0 16px; }
.team-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
.team { padding: 18px; border-radius: 16px; background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.team.ready { border-color: #22c55e; }
.team__head { display: flex; align-items: center; justify-content: space-between; }
.team__head h3 { margin: 0; font-size: 16px; }
.team__cat { font-size: 11px; padding: 2px 9px; border-radius: 999px; color: var(--pcr-accent); background: var(--pcr-soft); }
.team__desc { font-size: 12px; line-height: 1.7; color: var(--vp-c-text-2); margin: 10px 0; }
.team__members { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.member { display: flex; align-items: center; gap: 4px; padding: 3px 8px 3px 3px; border-radius: 999px; font-size: 11px; background: var(--pcr-soft); opacity: .55; }
.member.have { opacity: 1; background: rgba(34,197,94,.12); }
.member img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
.team__status { font-size: 12px; margin: 6px 0; }
.team__status.ok { color: #22c55e; }
.team__status.warn { color: #f59e0b; }
.team__tips { font-size: 11px; line-height: 1.6; color: var(--vp-c-text-3); margin: 6px 0; }
.team__tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
.team__tags span { font-size: 10px; padding: 2px 7px; border-radius: 6px; color: var(--vp-c-text-2); border: 1px solid var(--pcr-border); }

.toast { position: fixed; left: 50%; bottom: 32px; transform: translateX(-50%); padding: 10px 20px; border-radius: 999px; font-size: 13px; color: #fff; background: var(--pcr-accent); box-shadow: var(--pcr-shadow); z-index: 200; }

@media (max-width: 640px) {
  .summary__actions { margin-left: 0; }
  .team-grid { grid-template-columns: 1fr; }
}
</style>
