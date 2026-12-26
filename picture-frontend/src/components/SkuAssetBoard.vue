<template>
  <a-card class="sku-board" size="small" :bordered="false">
    <template #title>
      <div class="board-title">
        <div class="title-left">
          <ThunderboltFilled class="title-icon" />
          <span>素材缺口看板</span>
        </div>
        <a-button size="small" @click="reload">刷新</a-button>
      </div>
    </template>

    <a-spin :spinning="loading">
      <a-alert v-if="error" type="error" message="加载缺口失败，请刷新重试" />
      <a-empty v-else-if="!loading && boardList.length === 0"
        description="该店铺下还没有 SKU，请先创建商品"
      />

      <div v-else-if="!loading" class="board-list">
        <div v-for="item in boardList" :key="item.productId" class="board-item">
          <div class="item-header">
            <div class="sku-info">
              <a-tag color="blue" class="sku-tag">{{ item.sku }}</a-tag>
              <span class="sku-title">{{ item.title }}</span>
            </div>
            <div class="coverage">
              <a-progress
                type="circle"
                :size="34"
                :percent="item.coverRate"
                :stroke-color="item.coverRate === 100 ? 'var(--ec-success)' : 'var(--ec-warning)'"
              />
              <div class="coverage-text">
                <div class="coverage-value">{{ item.coverRate }}%</div>
                <div class="coverage-label">平台齐备率</div>
              </div>
            </div>
          </div>

          <div class="platform-row">
            <div v-for="cell in item.cells" :key="cell.platform" class="platform-cell"
                 :class="{ 'is-missing': cell.gaps.length }">
              <strong>{{ PLATFORM_MAP[cell.platform] }}</strong>
              <div v-if="!cell.gaps.length" class="cell-status">素材已齐</div>
              <a-button v-for="gap in cell.gaps" :key="gap.assetType" type="link" danger size="small"
                :disabled="!canUpload" @click="emit('generate', gap)">缺{{ gap.assetTypeName || gap.assetType }}</a-button>
            </div>
          </div>
        </div>
      </div>
    </a-spin>
  </a-card>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { ThunderboltFilled } from '@ant-design/icons-vue'
import { getSpaceMissingAnalyzeUsingPost } from '@/api/spaceAnalyzeController'
import { PLATFORM_MAP } from '@/constants/ecommerce'

const props = defineProps<{ spaceId: string | number, products: API.Product[], canUpload: boolean }>()
const emit = defineEmits<{ generate: [gap: API.SpaceMissingAnalyzeResponse] }>()
const gaps = ref<API.SpaceMissingAnalyzeResponse[]>([])
const loading = ref(true)
const error = ref(false)
let version = 0
const reload = async () => {
  const ticket = ++version
  loading.value = true
  error.value = false
  try {
    const { data } = await getSpaceMissingAnalyzeUsingPost({spaceId: props.spaceId})
    if (data.code !== 0 || !data.data) throw new Error(data.message)
    if (ticket === version) gaps.value = data.data
  } catch {
    if (ticket === version) error.value = true
  } finally {
    if (ticket === version) loading.value = false
  }
}
const boardList = computed(() => {
  const grouped = new Map<string, API.SpaceMissingAnalyzeResponse[]>()
  for (const gap of gaps.value) {
    const key = gap.productId + '/' + gap.platform
    grouped.set(key, [...(grouped.get(key) || []), gap])
  }
  return props.products.map(product => {
    const cells = Object.keys(PLATFORM_MAP).filter(p => p !== 'COMMON').map(platform => ({
      platform, gaps: grouped.get(product.id + '/' + platform) || []
    }))
    return {...product, productId: product.id, cells,
      coverRate: Math.round(100 * cells.filter(c => !c.gaps.length).length / cells.length)}
  })
})
watch(() => props.spaceId, reload, { immediate: true })
defineExpose({reload})
</script>

<style scoped>
.sku-board {
  margin-bottom: 16px;
  background: linear-gradient(180deg, #fbfcfe 0%, #ffffff 100%);
}

.board-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.title-icon {
  color: var(--ec-accent);
}

.title-help {
  color: var(--ec-text-tertiary);
  font-size: 13px;
}

.board-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.board-item {
  border: 1px solid var(--ec-border-light);
  border-radius: var(--ec-radius-sm);
  padding: 14px 16px;
  transition: border-color 0.2s, box-shadow 0.2s;
  background: #fff;
}

.board-item:hover {
  border-color: #d6e0f0;
  box-shadow: 0 2px 10px rgba(22, 32, 46, 0.05);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  gap: 16px;
}

.sku-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.sku-tag {
  margin: 0;
  font-weight: 700;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.sku-title {
  color: var(--ec-text-secondary);
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coverage {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.coverage-text {
  line-height: 1.2;
}

.coverage-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--ec-text);
}

.coverage-label {
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.platform-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}

.platform-cell {
  border: 1px solid var(--ec-border-light);
  border-radius: var(--ec-radius-sm);
  padding: 10px 12px;
  cursor: pointer;
  transition: all 0.18s;
  background: #fafbfd;
}

.platform-cell:hover {
  border-color: var(--ec-primary);
  background: var(--ec-primary-bg);
  transform: translateY(-1px);
}

.platform-cell.is-missing {
  border-color: #ffd2cc;
  background: var(--ec-danger-bg);
}

.platform-cell.is-missing:hover {
  border-color: var(--ec-danger);
  background: #ffe7e3;
}

.cell-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.cell-platform {
  font-size: 12px;
  font-weight: 600;
  color: var(--ec-text-secondary);
}

.ok-icon {
  color: var(--ec-success);
  font-size: 13px;
}

.miss-icon {
  color: var(--ec-danger);
  font-size: 13px;
}

.cell-status {
  font-size: 13px;
  font-weight: 500;
  color: var(--ec-text);
}

.platform-cell.is-missing .cell-status {
  color: var(--ec-danger);
}
</style>
