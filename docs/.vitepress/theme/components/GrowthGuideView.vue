<script setup lang="ts">
import { computed, ref } from 'vue'
import growth from '../../data/growth.json'
import SiteFooter from './SiteFooter.vue'

const query = ref('')
const priority = ref('all')

const positions = Array.from(new Set(growth.map((g) => g.position).filter(Boolean)))
const position = ref('all')

const rows = computed(() => growth.filter((g) => {
  if (priority.value !== 'all' && g.priority !== priority.value) return false
  if (position.value !== 'all' && g.position !== position.value) return false
  const q = query.value.trim().toLowerCase()
  return !q || g.name.toLowerCase().includes(q)
}))

const priorityLabel: Record<string, string> = { 高: 'high', 中: 'mid', 低: 'low' }
</script>

<template>
  <div class="growth">
    <div class="notice">
      <strong>口径说明：</strong>下表是按角色位置与碎片获取方式生成的<strong>通用培养示例</strong>，不是官方推荐，也不代表当前版本强度榜。
      实际投入请结合队伍需求、专武等级和版本环境判断。
    </div>

    <div class="toolbar">
      <input v-model="query" class="search" type="search" placeholder="搜索角色名" />
      <select v-model="position" class="select">
        <option value="all">全部位置</option>
        <option v-for="p in positions" :key="p" :value="p">{{ p }}</option>
      </select>
      <select v-model="priority" class="select">
        <option value="all">全部优先级</option>
        <option value="高">高</option>
        <option value="中">中</option>
      </select>
      <span class="count">{{ rows.length }} 条</span>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>角色</th><th>位置</th><th>推荐 Rank</th><th>技能顺序</th><th>专武</th><th>优先级</th><th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td class="name">{{ row.name }}</td>
            <td>{{ row.position || '—' }}</td>
            <td><code>{{ row.rank }}</code></td>
            <td>{{ row.skill }}</td>
            <td>{{ row.weapon }}</td>
            <td><span class="tag" :class="`tag--${priorityLabel[row.priority] || 'mid'}`">{{ row.priority }}</span></td>
            <td class="note">{{ row.note }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.notice {
  padding: 14px 18px; margin-bottom: 20px; border-radius: 12px;
  font-size: 13px; line-height: 1.7; color: var(--vp-c-text-2);
  background: var(--pcr-soft); border: 1px solid var(--pcr-border);
}
.toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; align-items: center; }
.search, .select {
  padding: 9px 12px; border-radius: 10px; font-size: 13px;
  color: var(--vp-c-text-1); background: var(--pcr-card);
  border: 1px solid var(--pcr-border); outline: none;
}
.search { flex: 1; min-width: 200px; }
.search:focus, .select:focus { border-color: var(--pcr-accent); }
.count { margin-left: auto; font-size: 12px; color: var(--vp-c-text-3); }

.table-wrap { overflow-x: auto; border: 1px solid var(--pcr-border); border-radius: 14px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 820px; }
th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--pcr-border); }
th { font-size: 12px; color: var(--vp-c-text-2); background: var(--pcr-soft); white-space: nowrap; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover { background: var(--pcr-soft); }
.name { font-weight: 600; white-space: nowrap; }
.note { color: var(--vp-c-text-2); }
code { font-size: 12px; color: var(--pcr-accent); }
.tag { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 11px; }
.tag--high { color: #fff; background: #ec4899; }
.tag--mid { color: #fff; background: #8b5cf6; }
.tag--low { color: #fff; background: #64748b; }
</style>
