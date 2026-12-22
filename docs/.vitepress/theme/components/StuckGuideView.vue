<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import characters from '../../data/characters.json'
import solutions from '../../data/solutions.json'
import SiteFooter from './SiteFooter.vue'

type Ch = (typeof characters)[number]
type Solution = (typeof solutions)[number]
const STORAGE_KEY = 'pcr-guide-mybox'

function loadBox(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw) as number[])
  } catch { /* ignore */ }
  return new Set()
}
const owned = ref<Set<number>>(loadBox())
watch(owned, () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...owned.value])) } catch { /* ignore */ }
}, { deep: true })

const nameToChar = new Map<string, Ch>()
for (const ch of characters) nameToChar.set(ch.name, ch)

const selectedId = ref<string>(solutions[0].id)
const current = computed(() => solutions.find((s) => s.id === selectedId.value) as Solution)

function isOwned(name: string) {
  const ch = nameToChar.get(name)
  return !!(ch && owned.value.has(ch.id))
}

function slotPicks(slot: (typeof solutions)[number]['slots'][number]) {
  const ownedPicks = slot.pool.filter(isOwned).slice(0, slot.need)
  return ownedPicks
}

function slotMissing(slot: (typeof solutions)[number]['slots'][number]) {
  return Math.max(0, slot.need - slotPicks(slot).length)
}

const totalMissing = computed(() => current.value.slots.reduce((sum, s) => sum + slotMissing(s), 0))
const totalNeed = computed(() => current.value.slots.reduce((sum, s) => sum + s.need, 0))
const filled = computed(() => totalNeed.value - totalMissing.value)

function charOf(name: string) { return nameToChar.get(name) }
</script>

<template>
  <div class="stuck">
    <div class="notice">
      选择卡关场景，系统按你的 Box 从角色池里自动配队。缺少的角色会标出，可用于判断该练谁或抽谁。
      Box 数据来自「我的 Box」页，两处共用同一份本地记录。
    </div>

    <div class="box-brief">
      <span>已拥有 <strong>{{ owned.size }}</strong> 名角色</span>
      <a :href="withBase('/mybox')">去「我的 Box」编辑 →</a>
    </div>

    <div class="scenes">
      <button
        v-for="s in solutions"
        :key="s.id"
        class="scene"
        :class="{ active: selectedId === s.id }"
        @click="selectedId = s.id"
      >
        <strong>{{ s.name }}</strong>
        <span>{{ s.enemy }}</span>
      </button>
    </div>

    <section class="result">
      <div class="result__head">
        <h2>{{ current.name }}</h2>
        <span class="result__progress" :class="{ ok: totalMissing === 0 }">
          {{ totalMissing === 0 ? '可组建' : `已凑齐 ${filled}/${totalNeed}` }}
        </span>
      </div>
      <p class="result__idea"><strong>思路：</strong>{{ current.idea }}</p>
      <p class="result__strategy">{{ current.strategy }}</p>

      <div class="slots">
        <div v-for="slot in current.slots" :key="slot.role" class="slot">
          <div class="slot__head">
            <h3>{{ slot.role }}</h3>
            <span>需要 {{ slot.need }}</span>
          </div>
          <div class="slot__chosen">
            <template v-if="slotPicks(slot).length">
              <div v-for="name in slotPicks(slot)" :key="name" class="pick">
                <img v-if="charOf(name)" :src="withBase(charOf(name)!.avatar)" :alt="name" />
                <span>{{ name }}</span>
              </div>
            </template>
            <span v-else class="slot__none">未拥有候选角色</span>
          </div>
          <p v-if="slotMissing(slot) > 0" class="slot__warn">
            还缺 {{ slotMissing(slot) }} 名，候选：{{ slot.pool.filter(n => !isOwned(n)).join('、') || '角色池已全部拥有' }}
          </p>
          <p class="slot__pool">候选池：{{ slot.pool.join('、') }}</p>
        </div>
      </div>
    </section>

    <SiteFooter />
  </div>
</template>

<style scoped>
.stuck { padding-bottom: 20px; }
.notice {
  padding: 12px 16px; margin-bottom: 20px; border-radius: 12px;
  font-size: 13px; line-height: 1.6; color: var(--vp-c-text-2);
  background: var(--pcr-soft); border: 1px solid var(--pcr-border);
}
.box-brief { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin-bottom: 18px; font-size: 13px; color: var(--vp-c-text-2); }
.box-brief strong { color: var(--pcr-accent); font-size: 16px; }
.box-brief a { font-size: 12px; }

.scenes { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-bottom: 28px; }
.scene { display: flex; flex-direction: column; gap: 6px; padding: 14px; border-radius: 12px; cursor: pointer; text-align: left; color: var(--vp-c-text-1); background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.scene:hover { border-color: var(--pcr-accent); }
.scene.active { border-color: var(--pcr-accent); box-shadow: 0 0 0 1px var(--pcr-accent) inset; }
.scene strong { font-size: 14px; }
.scene span { font-size: 12px; color: var(--vp-c-text-2); }

.result { padding: 22px; border-radius: 16px; background: var(--pcr-card); border: 1px solid var(--pcr-border); }
.result__head { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
.result__head h2 { margin: 0; font-size: 20px; }
.result__progress { padding: 4px 12px; border-radius: 999px; font-size: 12px; color: #f59e0b; background: rgba(245,158,11,.12); }
.result__progress.ok { color: #22c55e; background: rgba(34,197,94,.12); }
.result__idea { font-size: 13px; line-height: 1.7; margin: 16px 0 6px; }
.result__strategy { font-size: 13px; line-height: 1.7; color: var(--vp-c-text-2); margin: 0 0 20px; }

.slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.slot { padding: 14px; border-radius: 12px; background: var(--pcr-soft); border: 1px solid var(--pcr-border); }
.slot__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.slot__head h3 { margin: 0; font-size: 14px; }
.slot__head span { font-size: 11px; color: var(--vp-c-text-3); }
.slot__chosen { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.pick { display: flex; align-items: center; gap: 5px; padding: 3px 10px 3px 3px; border-radius: 999px; font-size: 12px; background: rgba(34,197,94,.12); }
.pick img { width: 26px; height: 26px; border-radius: 50%; object-fit: cover; }
.slot__none { font-size: 12px; color: var(--vp-c-text-3); }
.slot__warn { font-size: 11px; line-height: 1.6; color: #f59e0b; margin: 6px 0; }
.slot__pool { font-size: 11px; line-height: 1.6; color: var(--vp-c-text-3); margin: 6px 0 0; }

@media (max-width: 640px) {
  .slots { grid-template-columns: 1fr; }
}
</style>
