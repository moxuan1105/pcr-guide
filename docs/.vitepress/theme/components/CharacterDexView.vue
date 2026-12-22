<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import characters from '../../data/characters.json'
import meta from '../../data/meta.json'
import SiteFooter from './SiteFooter.vue'

const query = ref('')
const rarity = ref('all')
const position = ref('all')
const attack = ref('all')
const limited = ref('all')
const selected = ref<(typeof characters)[number] | null>(null)

const positions = Array.from(new Set(characters.map((c) => c.position).filter(Boolean)))
const rarities = Array.from(new Set(characters.map((c) => c.rarity).filter(Boolean))).sort((a, b) => b - a)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return characters.filter((ch) => {
    if (rarity.value !== 'all' && ch.rarity !== Number(rarity.value)) return false
    if (position.value !== 'all' && ch.position !== position.value) return false
    if (attack.value !== 'all' && ch.attackType !== attack.value) return false
    if (limited.value !== 'all' && ch.limited !== limited.value) return false
    if (!q) return true
    return [ch.name, ch.guild, ch.element].some((v) => v.toLowerCase().includes(q))
  })
})

function open(ch: (typeof characters)[number]) { selected.value = ch }
function close() { selected.value = null }
function legacyOf(ch: (typeof characters)[number]) { return ch.legacyDetail as any }
</script>

<template>
  <div class="dex">
    <div class="notice">
      <strong>数据来源：</strong>{{ meta.characterSource }}，共 {{ characters.length }} 名角色。以游戏内实际内容为准。
    </div>

    <div class="toolbar">
      <input v-model="query" class="search" type="search" placeholder="搜索角色名、公会或属性" />
      <select v-model="position" class="select">
        <option value="all">全部站位</option>
        <option v-for="p in positions" :key="p" :value="p">{{ p }}</option>
      </select>
      <select v-model="rarity" class="select">
        <option value="all">全部星级</option>
        <option v-for="r in rarities" :key="r" :value="r">{{ r }}★</option>
      </select>
      <select v-model="attack" class="select">
        <option value="all">全部攻击</option>
        <option value="物理">物理</option>
        <option value="魔法">魔法</option>
      </select>
      <select v-model="limited" class="select">
        <option value="all">全部类型</option>
        <option value="常驻">常驻</option>
        <option value="限定">限定</option>
        <option value="FES">FES</option>
      </select>
      <span class="count">{{ filtered.length }} / {{ characters.length }}</span>
    </div>

    <div v-if="filtered.length" class="grid">
      <button v-for="ch in filtered" :key="ch.id" class="card" @click="open(ch)">
        <div class="card__avatar">
          <img :src="withBase(ch.avatar)" :alt="ch.name" />
          <span class="card__stars">{{ '★'.repeat(ch.rarity || 0) }}</span>
        </div>
        <div class="card__body">
          <strong class="card__name">{{ ch.name }}</strong>
          <span class="card__tags">{{ ch.position }} · {{ ch.attackType }}</span>
        </div>
      </button>
    </div>
    <p v-else class="empty">没有匹配的角色，试试其他关键词。</p>

    <div v-if="selected" class="modal" @click.self="close">
      <div class="modal__panel">
        <button class="modal__close" aria-label="关闭" @click="close">×</button>
        <div class="modal__head">
          <img :src="withBase(selected.avatar)" :alt="selected.name" />
          <div>
            <h3>{{ selected.name }}</h3>
            <p class="modal__stars">{{ '★'.repeat(selected.rarity || 0) }}</p>
            <p class="modal__meta">{{ selected.position }} · {{ selected.attackType }} · {{ selected.element }}属性 · {{ selected.limited }}</p>
            <a v-if="selected.detailUrl" :href="selected.detailUrl" target="_blank" rel="noreferrer" class="modal__link">在 Wiki 查看完整资料 →</a>
          </div>
        </div>

        <dl class="facts">
          <div><dt>公会</dt><dd>{{ selected.guild || '—' }}</dd></div>
          <div><dt>六星</dt><dd>{{ selected.sixStar || '—' }}</dd></div>
          <div><dt>专武</dt><dd>{{ selected.weapon || '—' }}</dd></div>
          <div><dt>碎片获取</dt><dd>{{ selected.source || '—' }}</dd></div>
          <div><dt>简中服实装</dt><dd>{{ selected.implementedCn ? '已实装' : '未实装' }}</dd></div>
          <div><dt>初始星级</dt><dd>{{ selected.rarityLabel }}</dd></div>
        </dl>

        <template v-if="legacyOf(selected)?.connectSkill">
          <h4>连结爆发</h4>
          <p class="skill-name">{{ legacyOf(selected).connectSkill.skill_name }}</p>
          <p class="skill-desc">{{ legacyOf(selected).connectSkill.skill_effect }}</p>
          <h4>技能</h4>
          <div v-for="(skill, i) in legacyOf(selected).skills" :key="i" class="skill">
            <strong>{{ skill.skill_name }}</strong>
            <p>{{ skill.skill_effect || skill.skill_description }}</p>
          </div>
        </template>
        <p v-else class="hint">该角色的技能详情尚未收录，可点上方 Wiki 链接查看。</p>
      </div>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.notice {
  padding: 12px 16px; margin-bottom: 20px; border-radius: 12px;
  font-size: 13px; line-height: 1.6; color: var(--vp-c-text-2);
  background: var(--pcr-soft); border: 1px solid var(--pcr-border);
}
.toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; align-items: center; }
.search, .select {
  padding: 9px 12px; border-radius: 10px; font-size: 13px;
  color: var(--vp-c-text-1); background: var(--pcr-card);
  border: 1px solid var(--pcr-border); outline: none;
}
.search { flex: 1; min-width: 200px; }
.search:focus, .select:focus { border-color: var(--pcr-accent); }
.count { margin-left: auto; font-size: 12px; color: var(--vp-c-text-3); }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 14px; }
.card {
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  padding: 14px 10px; border-radius: 16px; cursor: pointer; text-align: center;
  color: var(--vp-c-text-1); background: var(--pcr-card);
  border: 1px solid var(--pcr-border); transition: transform .18s, box-shadow .18s;
}
.card:hover { transform: translateY(-3px); box-shadow: var(--pcr-shadow); border-color: var(--pcr-accent); }
.card__avatar img { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; }
.card__stars { display: block; margin-top: 6px; font-size: 11px; letter-spacing: 1px; color: #f59e0b; }
.card__body { display: flex; flex-direction: column; gap: 4px; }
.card__name { font-size: 13px; }
.card__tags { font-size: 11px; color: var(--vp-c-text-3); }
.empty { color: var(--vp-c-text-2); font-size: 13px; }

.modal {
  position: fixed; inset: 0; z-index: 100; display: grid; place-items: center;
  padding: 24px; background: rgba(15, 10, 30, .65); backdrop-filter: blur(4px);
}
.modal__panel {
  position: relative; width: min(680px, 100%); max-height: 86vh; overflow-y: auto;
  padding: 28px; border-radius: 20px; background: var(--vp-c-bg);
  border: 1px solid var(--pcr-border); box-shadow: 0 24px 70px rgba(0,0,0,.35);
}
.modal__close {
  position: absolute; top: 16px; right: 18px; width: 32px; height: 32px;
  border: 0; border-radius: 50%; cursor: pointer; font-size: 22px;
  color: var(--vp-c-text-2); background: var(--pcr-soft);
}
.modal__head { display: flex; gap: 20px; align-items: center; margin-bottom: 20px; }
.modal__head img { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; }
.modal__head h3 { margin: 0 0 4px; font-size: 22px; }
.modal__stars { margin: 0 0 4px; color: #f59e0b; letter-spacing: 2px; }
.modal__meta { margin: 2px 0; font-size: 12px; color: var(--vp-c-text-2); }
.modal__link { font-size: 12px; }
.facts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 20px; margin: 0 0 20px; }
.facts div { padding: 8px 0; border-bottom: 1px solid var(--pcr-border); }
.facts dt { font-size: 11px; color: var(--vp-c-text-3); }
.facts dd { margin: 2px 0 0; font-size: 13px; }
h4 { margin: 22px 0 8px; font-size: 15px; color: var(--pcr-accent); }
.skill-name { margin: 0 0 4px; font-size: 14px; font-weight: 600; }
.skill-desc, .skill p { margin: 0 0 8px; font-size: 12px; line-height: 1.7; color: var(--vp-c-text-2); }
.skill { margin-bottom: 12px; }
.hint { font-size: 12px; color: var(--vp-c-text-3); }

@media (max-width: 640px) {
  .facts { grid-template-columns: 1fr; }
  .modal__head { align-items: flex-start; }
  .modal__head img { width: 64px; height: 64px; }
}
</style>
