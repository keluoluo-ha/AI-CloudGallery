<template>
  <div class="space-coverage-analyze">
    <a-card title="素材平台覆盖率" size="small" class="coverage-card">
      <template #extra>
        <a-tooltip title="平台必需素材全部通过审核并符合规格，才计入齐备率">
          <a-icon type="question-circle" class="help-icon" />
        </a-tooltip>
      </template>

      <a-spin :spinning="loading">
        <a-empty
          v-if="!loading && dataList.length === 0"
          description="该店铺下还没有 SKU，无法统计覆盖率"
        />

        <template v-else>
          <!-- 概览数字 -->
          <div class="overview">
            <div class="overview-item">
              <div class="ov-value">{{ totalSku }}</div>
              <div class="ov-label">SKU 总数</div>
            </div>
            <a-divider type="vertical" />
            <div class="overview-item">
              <div class="ov-value is-warn">{{ totalMissing }}</div>
              <div class="ov-label">缺失项</div>
            </div>
            <a-divider type="vertical" />
            <div class="overview-item">
              <div class="ov-value" :class="overallRate === 100 ? 'is-ok' : 'is-warn'">
                {{ overallRate }}%
              </div>
              <div class="ov-label">整体齐备率</div>
            </div>
          </div>

          <!-- 图表 -->
          <v-chart :option="chartOptions" style="height: 280px; max-width: 100%;" />

          <!-- 各平台明细 -->
          <div class="platform-list">
            <div v-for="item in dataList" :key="item.platform" class="platform-row">
              <span class="pl-name">{{ item.platformName }}</span>
              <a-progress
                class="pl-progress"
                :percent="item.coverageRate ?? 0"
                :stroke-color="rateColor(item.coverageRate ?? 0)"
                :show-info="false"
                size="small"
              />
              <span class="pl-value" :class="rateClass(item.coverageRate ?? 0)">
                {{ item.coverageRate ?? 0 }}%
              </span>
              <span class="pl-count">
                {{ item.coveredSkuCount }}/{{ item.skuCount }} 已齐备
              </span>
            </div>
          </div>
        </template>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import VChart from 'vue-echarts'
import 'echarts'
import { message } from 'ant-design-vue'
import { getSpaceCoverageAnalyzeUsingPost } from '@/api/spaceAnalyzeController.ts'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: number | string
}
const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

// 图表数据
const dataList = ref<API.SpaceCoverageAnalyzeResponse[]>([])
// 加载状态
const loading = ref(true)

// 获取数据
const fetchData = async () => {
  loading.value = true
  const res = await getSpaceCoverageAnalyzeUsingPost({
    queryAll: props.queryAll,
    queryPublic: props.queryPublic,
    spaceId: props.spaceId,
  })
  if (res.data.code === 0) {
    dataList.value = res.data.data ?? []
  } else {
    message.error('获取素材覆盖率失败，' + res.data.message)
  }
  loading.value = false
}

/**
 * 监听变量，参数改变时触发数据的重新加载
 */
watchEffect(() => {
  fetchData()
})

// SKU 总数
const totalSku = computed(() => dataList.value[0]?.skuCount ?? 0)
// 缺失项总数
const totalMissing = computed(() =>
  dataList.value.reduce((sum, item) => sum + (item.missingSkuCount ?? 0), 0),
)
// 整体齐备率
const overallRate = computed(() => {
  const covered = dataList.value.reduce((sum, item) => sum + (item.coveredSkuCount ?? 0), 0)
  const total = dataList.value.reduce((sum, item) => sum + (item.skuCount ?? 0), 0)
  if (total === 0) {
    return 0
  }
  return Math.round((covered * 100) / total)
})

// 配色
const rateColor = (rate: number) => {
  if (rate === 100) return 'var(--ec-success)'
  if (rate >= 60) return 'var(--ec-warning)'
  return 'var(--ec-danger)'
}
const rateClass = (rate: number) => {
  if (rate === 100) return 'is-ok'
  if (rate >= 60) return 'is-mid'
  return 'is-warn'
}

// 图表选项：已齐备 / 缺失 堆叠柱状图
const chartOptions = computed(() => {
  const platforms = dataList.value.map((item) => item.platformName ?? item.platform ?? '')
  const covered = dataList.value.map((item) => item.coveredSkuCount ?? 0)
  const missing = dataList.value.map((item) => item.missingSkuCount ?? 0)

  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['素材已齐备', '素材缺失'], bottom: 0 },
    grid: { left: 40, right: 20, top: 20, bottom: 50 },
    xAxis: {
      type: 'category',
      data: platforms,
      axisLine: { lineStyle: { color: '#e6ebf2' } },
      axisLabel: { color: '#5b6b7f' },
    },
    yAxis: {
      type: 'value',
      name: 'SKU 数',
      nameTextStyle: { color: '#93a1b1' },
      axisLabel: { color: '#5b6b7f' },
      splitLine: { lineStyle: { color: '#f0f3f7' } },
    },
    series: [
      {
        name: '素材已齐备',
        type: 'bar',
        stack: 'total',
        data: covered,
        itemStyle: { color: '#16a34a', borderRadius: [0, 0, 0, 0] },
        barMaxWidth: 46,
      },
      {
        name: '素材缺失',
        type: 'bar',
        stack: 'total',
        data: missing,
        itemStyle: { color: '#ef4444', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 46,
      },
    ],
  }
})
</script>

<style scoped>
.coverage-card {
  height: 100%;
}

.help-icon {
  color: var(--ec-text-tertiary);
}

/* ---------- 概览 ---------- */
.overview {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 0 16px;
}

.overview-item {
  text-align: center;
  line-height: 1.3;
}

.ov-value {
  font-size: 26px;
  font-weight: 700;
  color: var(--ec-primary);
}

.ov-value.is-ok {
  color: var(--ec-success);
}

.ov-value.is-warn {
  color: var(--ec-danger);
}

.ov-label {
  font-size: 12px;
  color: var(--ec-text-tertiary);
}

/* ---------- 平台明细 ---------- */
.platform-list {
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px dashed var(--ec-border);
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.platform-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

.pl-name {
  min-width: 90px;
  font-weight: 600;
  color: var(--ec-text);
}

.pl-progress {
  flex: 1;
  min-width: 80px;
}

.pl-value {
  min-width: 44px;
  text-align: right;
  font-weight: 700;
}

.pl-value.is-ok {
  color: var(--ec-success);
}

.pl-value.is-mid {
  color: var(--ec-warning);
}

.pl-value.is-warn {
  color: var(--ec-danger);
}

.pl-count {
  min-width: 96px;
  text-align: right;
  font-size: 12px;
  color: var(--ec-text-tertiary);
}
</style>
