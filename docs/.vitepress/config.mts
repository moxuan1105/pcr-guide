import { defineConfig } from 'vitepress'

const base = process.env.SITE_BASE || '/'

export default defineConfig({
  base,
  title: '公主连结攻略站',
  description: '公主连结 Re:Dive 中文攻略站 - 角色图鉴、培养推荐、活动日历、我的 Box 与竞技场阵容',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['meta', { name: 'theme-color', content: '#a855f7' }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '首页', link: '/' },
      { text: '角色图鉴', link: '/characters' },
      { text: '培养推荐', link: '/growth' },
      { text: '我的 Box', link: '/mybox' },
      { text: '卡关解法', link: '/stuck' },
      { text: '活动日历', link: '/calendar' },
    ],
    sidebar: [
      {
        text: '攻略站',
        items: [
          { text: '首页', link: '/' },
          { text: '角色图鉴', link: '/characters' },
          { text: '培养推荐', link: '/growth' },
          { text: '我的 Box', link: '/mybox' },
          { text: '活动日历', link: '/calendar' },
        ],
      },
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询',
            displayDetails: '显示详情',
            backButtonTitle: '返回',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdatedText: '最后更新',
    editLink: false,
    socialLinks: [],
  },
})
