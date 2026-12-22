import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import HomeView from './components/HomeView.vue'
import CharacterDexView from './components/CharacterDexView.vue'
import GrowthGuideView from './components/GrowthGuideView.vue'
import EventCalendarView from './components/EventCalendarView.vue'
import MyBoxView from './components/MyBoxView.vue'
import StuckGuideView from './components/StuckGuideView.vue'
import SiteFooter from './components/SiteFooter.vue'
// @ts-ignore - Vite 处理 CSS 副作用导入
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeView', HomeView)
    app.component('CharacterDexView', CharacterDexView)
    app.component('GrowthGuideView', GrowthGuideView)
    app.component('EventCalendarView', EventCalendarView)
    app.component('MyBoxView', MyBoxView)
    app.component('StuckGuideView', StuckGuideView)
    app.component('SiteFooter', SiteFooter)
  },
}

export default theme
