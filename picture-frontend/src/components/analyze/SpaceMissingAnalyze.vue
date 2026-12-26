<template>
  <div class="space-missing-analyze">
    <a-card title="素材缺口明细" size="small" class="missing-card">
      <template #extra>
        <div class="card-extra">
          <a-select
            v-model:value="platformFilter"
            class="platform-filter"
            :options="platformOptions"
            allow-clear
            placeholder="全部平台"
            size="small"
          />
        </div>
      </template>

      <a-spin :spinning="loading">
        <a-alert v-if="failed" type="error" message="缺口加载失败，请刷新重试" />
        <a-empty
          v-else-if="!loading && filteredList.length === 0"
          :description="missingList.length === 0 ? '所有 SKU 素材已齐备，无需补图' : '该平台下没有缺口'"
        />

        <a-table
          v-else
          :data-source="filteredList"
          :columns="columns"
          :pagination="{ pageSize: 8, size: 'small', showSizeChanger: false }"
          :row-key="(r: API.SpaceMissingAnalyzeResponse) => [r.platform, r.productId, r.assetType].join('-')"
          size="small"
          :scroll="{ y: 320 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'platform'">
              <a-tag :color="platformColor(record.platform)">
                {{ record.platformName }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'sku'">
              <a-space :size="6">
                <a-tag color="blue" class="sku-tag">{{ record.sku }}</a-tag>
                <span class="sku-title">{{ record.title }}</span>
              </a-space>
            </template>
            <template v-else-if="column.key === 'assetType'">
              <a-tag color="red">{{ record.assetTypeName }}</a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button
                type="link"
                size="small"
                @click="generator?.open(record)"
              >
                <template #icon><ThunderboltFilled /></template>
                AI 补图
              </a-button>
            </template>
          </template>
        </a-table>
      </a-spin>
    </a-card>

    <!-- AI 生成弹窗 -->
    <GapGenerator ref="generator" :space-id="spaceId" @success="fetchData" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { ThunderboltFilled } from '@ant-design/icons-vue'
import { getSpaceMissingAnalyzeUsingPost } from '@/api/spaceAnalyzeController.ts'
import GapGenerator from '@/components/GapGenerator.vue'
import { PLATFORM_MAP } from '@/constants/ecommerce.ts'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: number | string
}
const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

// 缺口明细
const missingList = ref<API.SpaceMissingAnalyzeResponse[]>([])
// 加载状态
const loading = ref(true)
// 平台筛选
const platformFilter = ref<string | undefined>(undefined)

// AI 生成弹窗
const generator = ref<InstanceType<typeof GapGenerator>>()

// 获取数据
const failed = ref(false)
let version = 0
const fetchData = async () => {
  const ticket = ++version
  loading.value = true
  failed.value = false
  try {
  const res = await getSpaceMissingAnalyzeUsingPost({
    queryAll: props.queryAll,
    queryPublic: props.queryPublic,
    spaceId: props.spaceId,
  })
  if (ticket !== version) return
  if (res.data.code === 0) {
    missingList.value = res.data.data ?? []
  } else {
    failed.value = true
  }
  } catch {
    if (ticket === version) failed.value = true
  } finally {
    if (ticket === version) loading.value = false
  }
}

/**
 * 监听变量，参数改变时触发数据的重新加载
 */
watchEffect(() => {
  fetchData()
})

// 平台下拉选项
const platformOptions = computed(() => {
  const platforms = [...new Set(missingList.value.map((item) => item.platform).filter(Boolean))]
  return platforms.map((p) => ({ value: p, label: PLATFORM_MAP[p!] ?? p }))
})

// 筛选后的列表
const filteredList = computed(() => {
  if (!platformFilter.value) {
    return missingList.value
  }
  return missingList.value.filter((item) => item.platform === platformFilter.value)
})

// 表格列
const columns = [
  { title: '平台', key: 'platform', width: 120 },
  { title: 'SKU / 商品', key: 'sku', ellipsis: true },
  { title: '缺失素材', key: 'assetType', width: 100 },
  { title: '操作', key: 'action', width: 110, align: 'right' as const },
]

// 平台配色
const platformColor = (platform?: string) => {
  switch (platform) {
    case 'AMAZON':
      return 'orange'
    case 'SHOPEE':
      return 'red'
    case 'TIKTOK':
      return 'blue'
    case 'TEMU':
      return 'purple'
    default:
      return 'default'
  }
}

</script>

<style scoped>
.missing-card {
  height: 100%;
}

.card-extra {
  display: flex;
  align-items: center;
  gap: 8px;
}

.platform-filter {
  width: 130px;
}

.sku-tag {
  margin: 0;
  font-weight: 700;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.sku-title {
  color: var(--ec-text-secondary);
  font-size: 12px;
}
</style>
