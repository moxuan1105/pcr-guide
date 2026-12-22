<script setup lang="ts">
import { computed } from 'vue'
import events from '../../data/events.json'
import meta from '../../data/meta.json'
import SiteFooter from './SiteFooter.vue'

const now = Date.now()
const time = (e: (typeof events)[number]) => new Date(e.start.replace(' ', 'T')).getTime()
const end = (e: (typeof events)[number]) => new Date(e.end.replace(' ', 'T')).getTime()

const groups = computed(() => {
  const sorted = [...events].sort((a, b) => time(a) - time(b))
  return {
    active: sorted.filter((e) => time(e) <= now && end(e) >= now),
    upcoming: sorted.filter((e) => time(e) > now),
    past: sorted.filter((e) => end(e) < now).reverse().slice(0, 12),
  }
})

const typeLabel: Record<string, string> = {
  '1': '扭蛋 / 登录',
  '2': '更新 / 通知',
  '3': '剧情活动 / 战队竞赛',
  '7': '掉落加成',
  'story': '剧情活动',
}

const regionNote = (e: (typeof events)[number]) => e.region || '日服'
const jaName = (e: (typeof events)[number]) => (e.nameJa && e.nameJa !== e.name ? e.nameJa : '')
</script>

<template>
  <div class="calendar">
    <div class="notice">
      <strong>数据来源：</strong>{{ meta.sources.eventsTwJp }}。活动时间为日服时间（UTC+9），请以游戏内公告为准。
      <template v-if="meta.eventsError"> 本次远程拉取失败，已使用本地基线数据。</template>
    </div>

    <section v-for="group in [
      { key: 'active', title: '进行中', items: groups.active },
      { key: 'upcoming', title: '即将开始', items: groups.upcoming },
      { key: 'past', title: '最近结束', items: groups.past },
    ]" :key="group.key" class="group">
      <h2 class="group__title">{{ group.title }} <span>{{ group.items.length }}</span></h2>
      <div v-if="group.items.length" class="list">
        <article v-for="event in group.items" :key="event.id" class="item" :class="`item--${group.key}`">
          <div class="item__main">
            <span class="item__type">{{ typeLabel[event.type] || '其他' }} · {{ regionNote(event) }}</span>
            <h3>
              <a v-if="event.url" :href="event.url" target="_blank" rel="noreferrer">{{ event.name }}</a>
              <template v-else>{{ event.name }}</template>
            </h3>
            <small v-if="jaName(event)" class="item__ja">{{ jaName(event) }}</small>
          </div>
          <div class="item__time">
            <span>{{ event.start }}</span>
            <span class="item__arrow">→</span>
            <span>{{ event.end }}</span>
          </div>
        </article>
      </div>
      <p v-else class="empty">暂无活动。</p>
    </section>

    <SiteFooter />
  </div>
</template>

<style scoped>
.notice {
  padding: 12px 16px; margin-bottom: 28px; border-radius: 12px;
  font-size: 13px; line-height: 1.7; color: var(--vp-c-text-2);
  background: var(--pcr-soft); border: 1px solid var(--pcr-border);
}
.group { margin-bottom: 36px; }
.group__title { margin: 0 0 14px; font-size: 18px; }
.group__title span {
  display: inline-block; margin-left: 6px; padding: 1px 8px; border-radius: 999px;
  font-size: 11px; color: var(--vp-c-text-2); background: var(--pcr-soft);
}
.list { display: flex; flex-direction: column; gap: 10px; }
.item {
  display: flex; flex-wrap: wrap; gap: 8px 20px; align-items: center; justify-content: space-between;
  padding: 14px 18px; border-radius: 14px; background: var(--pcr-card);
  border: 1px solid var(--pcr-border); border-left: 4px solid #94a3b8;
}
.item--active { border-left-color: #ec4899; }
.item--upcoming { border-left-color: #8b5cf6; }
.item--past { opacity: .75; }
.item__main { display: flex; flex-direction: column; gap: 6px; }
.item__type { font-size: 11px; color: var(--pcr-accent); }
.item__main h3 { margin: 0; font-size: 14px; font-weight: 600; }
.item__main h3 a { color: inherit; text-decoration: none; }
.item__main h3 a:hover { text-decoration: underline; }
.item__ja { font-size: 11px; color: var(--vp-c-text-3); }
.item__time { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--vp-c-text-3); }
.item__arrow { opacity: .6; }
.empty { font-size: 13px; color: var(--vp-c-text-2); }
</style>
