<template>
  <div id="basicLayout">
    <a-layout style="min-height: 100vh">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>
      <a-layout>
        <GlobalSider class="sider" />
        <a-layout-content class="content">
          <router-view />
        </a-layout-content>
      </a-layout>
      <a-layout-footer class="footer">
        <div class="footer-inner">
          <span class="footer-brand">跨境电商素材中台</span>
          <a-divider type="vertical" />
          <span class="footer-desc">一站式管理多平台商品素材 · AI 智能生成合规图</span>
        </div>
      </a-layout-footer>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalSider from '@/components/GlobalSider.vue'
</script>

<style scoped>
#basicLayout .header {
  padding-inline: 24px 16px;
  background: #fff;
  color: unset;
  border-bottom: 1px solid var(--ec-border);
  position: sticky;
  top: 0;
  z-index: 20;
}

#basicLayout .sider {
  background: #fff;
  border-right: 1px solid var(--ec-border);
  padding-top: 8px;
  /* 注意：不要在容器上写 min-height。
     未登录时侧边栏不渲染，容器若仍保留 min-height，
     会白白占掉一整屏高度，把正文挤到首屏之外，表现为"大片空白"。
     最小高度已下沉到 GlobalSider 内部的 .ant-layout-sider 上。 */
}

#basicLayout :deep(.ant-menu-root) {
  border-bottom: none !important;
  border-inline-end: none !important;
}

#basicLayout .content {
  padding: 24px 28px 32px;
  background: var(--ec-bg-page);
  min-height: calc(100vh - 64px);
}

#basicLayout .footer {
  background: #fff;
  border-top: 1px solid var(--ec-border);
  padding: 14px 24px;
  text-align: center;
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.footer-brand {
  color: var(--ec-text-secondary);
  font-weight: 600;
}

.footer-desc {
  color: var(--ec-text-tertiary);
}
</style>
