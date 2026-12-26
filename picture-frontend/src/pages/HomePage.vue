<template>
  <div id="homePage">
    <!-- 工作台顶部：平台筛选 + 搜索 -->
    <div class="hero">
      <div class="hero-left">
        <h1 class="hero-title">商品素材工作台</h1>
        <p class="hero-desc">
          进入店铺管理 SKU、补齐缺图，按平台下载审核通过的素材。
        </p>
      </div>
      <a-button type="primary" size="large" href="/my_space">进入我的店铺</a-button>
    </div>
    <div class="filter-bar">
      <strong>公共素材库</strong>
      <a-input-search
        v-model:value="searchParams.searchText"
        class="hero-search"
        placeholder="搜索素材名称或简介"
        enter-button="搜索"
        size="large"
        @search="doSearch"
      />
    </div>

    <!-- 平台筛选 -->
    <div class="filter-bar">
      <span class="filter-label">目标平台</span>
      <a-radio-group v-model:value="selectedPlatform" button-style="solid" @change="doSearch">
        <a-radio-button value="">全部</a-radio-button>
        <a-radio-button v-for="p in PLATFORM_OPTIONS" :key="p.value" :value="p.value">
          {{ p.label }}
        </a-radio-button>
      </a-radio-group>
      <a-divider type="vertical" />
      <span class="filter-label">素材类型</span>
      <a-radio-group v-model:value="selectedAssetType" button-style="solid" @change="doSearch">
        <a-radio-button value="">全部</a-radio-button>
        <a-radio-button v-for="t in ASSET_TYPE_OPTIONS" :key="t.value" :value="t.value">
          {{ t.label }}
        </a-radio-button>
      </a-radio-group>
    </div>

    <!-- 分类和标签筛选 -->
    <a-tabs v-model:active-key="selectedCategory" @change="doSearch">
      <a-tab-pane key="all" tab="全部素材" />
      <a-tab-pane v-for="category in categoryList" :tab="category" :key="category" />
    </a-tabs>
    <div class="tag-bar">
      <span style="margin-right: 8px">标签：</span>
      <a-space :size="[0, 8]" wrap>
        <a-checkable-tag
          v-for="(tag, index) in tagList"
          :key="tag"
          v-model:checked="selectedTagList[index]"
          @change="doSearch"
        >
          {{ tag }}
        </a-checkable-tag>
      </a-space>
    </div>

    <!-- 统计条 -->
    <div class="stat-bar">
      <div class="stat-item">
        <span class="stat-value">{{ total }}</span>
        <span class="stat-label">素材总数</span>
      </div>
      <a-divider type="vertical" />
      <div class="stat-item">
        <span class="stat-value">{{ currentPlatformName }}</span>
        <span class="stat-label">当前平台</span>
      </div>
    </div>

    <!-- 图片列表 -->
    <PictureList :dataList="dataList" :loading="loading" />
    <!-- 分页 -->
    <a-pagination
      style="text-align: right"
      v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize"
      :total="total"
      @change="onPageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  listPictureTagCategoryUsingGet,
  listPictureVoByPageUsingPost,
} from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import PictureList from '@/components/PictureList.vue' // 定义数据
import { ASSET_TYPE_OPTIONS, PLATFORM_OPTIONS, PLATFORM_MAP } from '@/constants/ecommerce.ts'

// 定义数据
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(true)

// 平台 / 素材类型筛选
const selectedPlatform = ref<string>('')
const selectedAssetType = ref<string>('')

const currentPlatformName = computed(() =>
  selectedPlatform.value ? PLATFORM_MAP[selectedPlatform.value] : '全部平台',
)

// 搜索条件
const searchParams = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  // 转换搜索参数
  const params = {
    ...searchParams,
    tags: [] as string[],
  }
  if (selectedCategory.value !== 'all') {
    params.category = selectedCategory.value
  }
  if (selectedPlatform.value) {
    params.platform = selectedPlatform.value
  }
  if (selectedAssetType.value) {
    params.assetType = selectedAssetType.value
  }
  // [true, false, false] => ['java']
  selectedTagList.value.forEach((useTag, index) => {
    if (useTag) {
      params.tags.push(tagList.value[index])
    }
  })
  const res = await listPictureVoByPageUsingPost(params)
  if (res.data.code === 0 && res.data.data) {
    dataList.value = res.data.data.records ?? []
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取数据失败，' + res.data.message)
  }
  loading.value = false
}

// 页面加载时获取数据，请求一次
onMounted(() => {
  fetchData()
})

// 分页参数
const onPageChange = (page: number, pageSize: number) => {
  searchParams.current = page
  searchParams.pageSize = pageSize
  fetchData()
}

// 搜索
const doSearch = () => {
  // 重置搜索条件
  searchParams.current = 1
  fetchData()
}

// 标签和分类列表
const categoryList = ref<string[]>([])
const selectedCategory = ref<string>('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<boolean[]>([])

/**
 * 获取标签和分类选项
 * @param values
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategoryUsingGet()
  if (res.data.code === 0 && res.data.data) {
    tagList.value = res.data.data.tagList ?? []
    categoryList.value = res.data.data.categoryList ?? []
  } else {
    message.error('获取标签分类列表失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})
</script>

<style scoped>
#homePage {
  margin-bottom: 16px;
}

/* ---------- Hero ---------- */
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  flex-wrap: wrap;
  background: linear-gradient(120deg, #16233d 0%, #1e3a6d 55%, #1a56db 100%);
  border-radius: 12px;
  padding: 26px 32px;
  margin-bottom: 20px;
  box-shadow: 0 6px 20px rgba(22, 35, 61, 0.18);
}

.hero-title {
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px;
  letter-spacing: 0.5px;
}

.hero-desc {
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
  margin: 0;
}

.hero-search {
  max-width: 420px;
  flex: 1;
  min-width: 280px;
}

.hero-search :deep(.ant-input) {
  border-radius: 8px 0 0 8px;
  border: none;
  height: 40px;
}

.hero-search :deep(.ant-input-search-button) {
  border-radius: 0 8px 8px 0;
  height: 40px;
  background: var(--ec-accent);
  border-color: var(--ec-accent);
  font-weight: 600;
}

.hero-search :deep(.ant-input-search-button:hover) {
  background: #ff9159;
  border-color: #ff9159;
}

/* ---------- 筛选条 ---------- */
.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background: #fff;
  border: 1px solid var(--ec-border);
  border-radius: var(--ec-radius);
  padding: 14px 18px;
  margin-bottom: 16px;
  box-shadow: var(--ec-shadow);
}

.filter-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ec-text-secondary);
  white-space: nowrap;
}

/* ---------- 统计条 ---------- */
.stat-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--ec-primary);
}

.stat-label {
  font-size: 12px;
  color: var(--ec-text-tertiary);
}

#homePage .tag-bar {
  margin-bottom: 16px;
}
</style>
