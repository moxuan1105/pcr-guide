<script setup lang="ts">
import meta from '../../data/meta.json'

const date = new Date(meta.syncedAt).toLocaleDateString('zh-CN', {
  year: 'numeric', month: '2-digit', day: '2-digit',
})
</script>

<template>
  <footer class="pcr-footer">
    <div class="pcr-footer__inner">
      <span>公主连结攻略站 · 数据同步于 {{ date }}</span>
      <span class="pcr-footer__note">{{ meta.note }}</span>
    </div>
  </footer>
</template>

<style scoped>
.pcr-footer {
  margin-top: 48px;
  border-top: 1px solid var(--pcr-border);
  padding: 20px 0 8px;
}
.pcr-footer__inner {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  justify-content: space-between;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.pcr-footer__note {
  opacity: .8;
}
</style>
