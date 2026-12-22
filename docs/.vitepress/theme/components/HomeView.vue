<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import characters from '../../data/characters.json'
import events from '../../data/events.json'
import meta from '../../data/meta.json'
import SiteFooter from './SiteFooter.vue'

const now = new Date()

const upcoming = computed(() =>
  events
    .filter((e) => new Date(e.end.replace(' ', 'T')).getTime() >= now.getTime())
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 5),
)

const featured = characters.slice(0, 6)

const links = [
  { to: '/characters', title: '角色图鉴', desc: '国服全角色：按站位、星级、攻击与限定筛选', icon: '✦', tone: 'pink' },
  { to: '/mybox', title: '我的 Box', desc: '勾选角色，按 Box 适配 JJC 阵容推荐', icon: '▣', tone: 'pink' },
  { to: '/stuck', title: '卡关解法', desc: '按卡关场景和 Box 自动配出针对性阵容', icon: '✚', tone: 'pink' },
  { to: '/growth', title: '培养推荐', desc: 'Rank、技能与专武的通用培养口径', icon: '◆', tone: 'violet' },
  { to: '/calendar', title: '活动日历', desc: '日台服活动排期，进行中与即将开始', icon: '▦', tone: 'blue' },
]
</script>

<template>
  <div class="home">
    <header class="hero">
      <div class="hero__glow" />
      <div class="hero__inner">
        <p class="hero__eyebrow">PRINCESS CONNECT! RE:DIVE</p>
        <h1 class="hero__title">兰德索尔攻略站</h1>
        <p class="hero__desc">
          角色图鉴来自国服官方 Wiki，活动排期来自蘭德索爾圖書館（日台服），参考 satroki 公主连结 Box 的资料体系整理。
        </p>
        <div class="hero__stats">
          <span><strong>{{ meta.characterCount }}</strong> 名角色</span>
          <span><strong>{{ meta.eventCount }}</strong> 条活动</span>
          <span><strong>6</strong> 个板块</span>
        </div>
      </div>
    </header>

    <main class="home__main">
      <section class="section">
        <div class="section__head">
          <h2>快速入口</h2>
          <p>从图鉴查角色，或从日历看今天该做什么</p>
        </div>
        <div class="link-grid">
          <a v-for="item in links" :key="item.to" :href="withBase(item.to)" class="link-card" :class="`link-card--${item.tone}`">
            <span class="link-card__icon">{{ item.icon }}</span>
            <span class="link-card__title">{{ item.title }}</span>
            <span class="link-card__desc">{{ item.desc }}</span>
            <span class="link-card__arrow">→</span>
          </a>
        </div>
      </section>

      <section class="section">
        <div class="section__head">
          <h2>近期活动</h2>
          <p>日台服来源：{{ meta.sources.eventsTwJp }}</p>
        </div>
        <div v-if="upcoming.length" class="event-list">
          <a v-for="event in upcoming" :key="event.id" :href="withBase('/calendar')" class="event-row">
            <span class="event-row__date">{{ event.start.slice(5, 10) }}</span>
            <span class="event-row__name">{{ event.name }}</span>
            <span class="event-row__time">{{ event.start.slice(11) }} ~ {{ event.end.slice(11) }}</span>
          </a>
        </div>
        <p v-else class="empty">当前没有可显示的活动数据。</p>
      </section>

      <section class="section">
        <div class="section__head">
          <h2>角色速览</h2>
          <p>当前收录 {{ meta.characterCount }} 名角色</p>
        </div>
        <div class="avatar-row">
          <a v-for="ch in featured" :key="ch.id" :href="withBase('/characters')" class="avatar-chip">
            <img :src="withBase(ch.avatar)" :alt="ch.name" />
            <span>{{ ch.name }}</span>
          </a>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.home { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.hero {
  position: relative; overflow: hidden;
  margin: 32px 0 40px; padding: 56px 40px;
  border-radius: 24px;
  background: linear-gradient(135deg, #6d28d9 0%, #a855f7 45%, #ec4899 100%);
  color: #fff;
  box-shadow: 0 18px 50px rgba(168, 85, 247, .28);
}
.hero__glow {
  position: absolute; inset: -40% -10% auto auto; width: 420px; height: 420px;
  background: radial-gradient(circle, rgba(255,255,255,.28), transparent 65%);
  pointer-events: none;
}
.hero__inner { position: relative; }
.hero__eyebrow { margin: 0 0 10px; font-size: 12px; letter-spacing: .22em; opacity: .8; }
.hero__title { margin: 0 0 14px; font-size: 40px; line-height: 1.2; }
.hero__desc { margin: 0; max-width: 620px; line-height: 1.8; opacity: .92; }
.hero__stats { display: flex; gap: 28px; margin-top: 28px; font-size: 13px; }
.hero__stats strong { font-size: 20px; margin-right: 4px; }

.section { margin-bottom: 44px; }
.section__head { margin-bottom: 16px; }
.section__head h2 { margin: 0 0 4px; font-size: 21px; }
.section__head p { margin: 0; font-size: 13px; color: var(--vp-c-text-2); }

.link-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.link-card {
  position: relative; display: flex; flex-direction: column; gap: 8px;
  padding: 22px; border-radius: 16px; text-decoration: none;
  color: var(--vp-c-text-1); background: var(--pcr-card);
  border: 1px solid var(--pcr-border); transition: transform .2s, box-shadow .2s;
}
.link-card:hover { transform: translateY(-3px); box-shadow: var(--pcr-shadow); }
.link-card__icon {
  display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px;
  font-size: 20px; color: #fff; background: var(--pcr-accent);
}
.link-card--violet .link-card__icon { background: #8b5cf6; }
.link-card--blue .link-card__icon { background: #3b82f6; }
.link-card__title { font-size: 17px; font-weight: 700; }
.link-card__desc { font-size: 13px; color: var(--vp-c-text-2); line-height: 1.6; }
.link-card__arrow { position: absolute; top: 20px; right: 22px; color: var(--vp-c-text-3); }

.event-list { display: flex; flex-direction: column; gap: 8px; }
.event-row {
  display: grid; grid-template-columns: 72px 1fr auto; gap: 12px; align-items: center;
  padding: 12px 16px; border-radius: 12px; text-decoration: none;
  color: var(--vp-c-text-1); background: var(--pcr-card);
  border: 1px solid var(--pcr-border);
}
.event-row:hover { border-color: var(--pcr-accent); }
.event-row__date { font-weight: 700; color: var(--pcr-accent); }
.event-row__name { font-size: 14px; }
.event-row__time { font-size: 12px; color: var(--vp-c-text-3); }
.empty { color: var(--vp-c-text-2); font-size: 13px; }

.avatar-row { display: flex; flex-wrap: wrap; gap: 12px; }
.avatar-chip {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  width: 88px; padding: 10px 6px; border-radius: 12px; text-decoration: none;
  color: var(--vp-c-text-1); font-size: 12px; background: var(--pcr-card);
  border: 1px solid var(--pcr-border);
}
.avatar-chip img { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; }
.avatar-chip:hover { border-color: var(--pcr-accent); }

@media (max-width: 640px) {
  .home { padding: 0 16px; }
  .hero { padding: 36px 24px; }
  .hero__title { font-size: 30px; }
  .event-row { grid-template-columns: 60px 1fr; }
  .event-row__time { grid-column: 2; }
}
</style>
