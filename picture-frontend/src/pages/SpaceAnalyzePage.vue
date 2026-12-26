<template>
  <div id="spaceAnalyzePage">
    <div class="page-head">
      <div class="head-left">
        <div class="head-icon"><BarChartOutlined /></div>
        <div>
          <h2 class="head-title">
            素材分析 -
            <span v-if="queryAll">全部店铺</span>
            <span v-else-if="queryPublic">公共素材库</span>
            <span v-else>
              <a :href="`/space/${spaceId}`" target="_blank">店铺 id：{{ spaceId }}</a>
            </span>
          </h2>
          <p class="head-desc">素材齐备率、缺口分布与多平台交付健康度</p>
        </div>
      </div>
    </div>

    <a-result v-if="!spaceId && !queryAll && !queryPublic" title="请先选择要分析的店铺" sub-title="进入店铺，点击素材分析查看平台齐备率和缺口。">
      <template #extra><a-button type="primary" href="/my_space">进入我的店铺</a-button></template>
    </a-result>
    <a-row v-else :gutter="[16, 16]">
      <!-- 电商专属：素材覆盖率分析 -->
      <a-col v-if="spaceId && !queryAll && !queryPublic" :xs="24" :md="12">
        <SpaceCoverageAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 电商专属：素材缺口明细 -->
      <a-col v-if="spaceId && !queryAll && !queryPublic" :xs="24" :md="12">
        <SpaceMissingAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 店铺使用分析 -->
      <a-col :xs="24" :md="12">
        <SpaceUsageAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 店铺分类分析 -->
      <a-col :xs="24" :md="12">
        <SpaceCategoryAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 标签分析 -->
      <a-col :xs="24" :md="12">
        <SpaceTagAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 图片大小分段分析 -->
      <a-col :xs="24" :md="12">
        <SpaceSizeAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 用户上传行为分析 -->
      <a-col :xs="24" :md="12">
        <SpaceUserAnalyze :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
      <!-- 店铺使用排行分析 -->
      <a-col :xs="24" :md="12">
        <SpaceRankAnalyze v-if="isAdmin" :spaceId="spaceId" :queryAll="queryAll" :queryPublic="queryPublic" />
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import SpaceUsageAnalyze from '@/components/analyze/SpaceUsageAnalyze.vue'
import SpaceCategoryAnalyze from '@/components/analyze/SpaceCategoryAnalyze.vue'
import SpaceTagAnalyze from '@/components/analyze/SpaceTagAnalyze.vue'
import SpaceSizeAnalyze from '@/components/analyze/SpaceSizeAnalyze.vue'
import SpaceUserAnalyze from '@/components/analyze/SpaceUserAnalyze.vue'
import SpaceRankAnalyze from '@/components/analyze/SpaceRankAnalyze.vue'
import SpaceCoverageAnalyze from '@/components/analyze/SpaceCoverageAnalyze.vue'
import SpaceMissingAnalyze from '@/components/analyze/SpaceMissingAnalyze.vue'
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore.ts'
import { BarChartOutlined } from '@ant-design/icons-vue'

const route = useRoute()

// 店铺 id
// 注意：雪花 id 是 19 位长整型（如 2122697671203045378），
//       超过 Number.MAX_SAFE_INTEGER（2^53-1），
//       一旦用 Number() 转换末尾几位就会被四舍五入掉，
//       导致查不到数据、页面一片空白。
//       这里统一保持字符串，只在发请求时原样透传。
const spaceId = computed<string | undefined>(() => {
  const raw = route.query?.spaceId
  if (raw === undefined || raw === null || raw === '') {
    return undefined
  }
  return Array.isArray(raw) ? raw[0] ?? undefined : String(raw)
})

// 是否查询所有店铺
const queryAll = computed(() => {
  return !!route.query?.queryAll
})

// 是否查询公共店铺
const queryPublic = computed(() => {
  return !!route.query?.queryPublic
})

// 判断用户是否为管理员
const loginUserStore = useLoginUserStore()
const loginUser = loginUserStore.loginUser
const isAdmin = computed(() => {
  return loginUser.userRole === 'admin'
})
</script>

<style scoped>
#spaceAnalyzePage {
  margin-bottom: 16px;
}

/* ---------- 页头 ---------- */
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.head-icon {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--ec-primary) 0%, #3b82f6 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(26, 86, 219, 0.25);
}

.head-title {
  margin: 0 0 2px;
  font-size: 20px;
  font-weight: 700;
  color: var(--ec-text);
}

.head-title a {
  color: var(--ec-primary);
}

.head-desc {
  margin: 0;
  font-size: 13px;
  color: var(--ec-text-secondary);
}
</style>
