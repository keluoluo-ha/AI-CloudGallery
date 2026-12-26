<template>
  <div id="spaceDetailPage">
    <!-- 店铺信息 -->
    <div class="page-head">
      <div class="head-left">
        <div class="head-icon"><ShopOutlined /></div>
        <div>
          <h2 class="head-title">{{ space.spaceName }}</h2>
          <p class="head-desc">
            店铺素材管理 ·
            {{ space.spaceType !== undefined ? SPACE_TYPE_MAP[space.spaceType] : '' }}
            · 共 {{ total }} 份素材
          </p>
        </div>
      </div>
      <a-space size="middle" wrap>
        <a-button
          v-if="canUploadPicture"
          type="primary"
          :href="`/add_picture?spaceId=${id}`"
          target="_blank"
        >
          <template #icon><CloudUploadOutlined /></template>
          上传素材
        </a-button>
        <a-button
          v-if="canManageSpaceUser"
          :icon="h(BarChartOutlined)"
          :href="`/space_analyze?spaceId=${id}`"
          target="_blank"
        >
          素材分析
        </a-button>
        <a-button
          v-if="canManageSpaceUser"
          :icon="h(TeamOutlined)"
          :href="`/spaceUserManage/${id}`"
          target="_blank"
        >
          成员管理
        </a-button>
        <a-button v-if="canEditPicture" :icon="h(EditOutlined)" @click="doBatchEdit">
          批量编辑
        </a-button>
        <a-tooltip
          :title="`店铺容量 ${formatSize(space.totalSize)} / ${formatSize(space.maxSize)}`"
        >
          <a-progress
            type="circle"
            :size="42"
            :percent="spaceUsagePercent"
          />
        </a-tooltip>
      </a-space>
    </div>

    <a-card size="small" style="margin-bottom: 16px">
      <a-space wrap>
        <strong>平台交付</strong>
        <a-select v-model:value="platform" :options="platforms" style="width: 150px" />
        <a-button :loading="exporting" @click="downloadZip">导出 ZIP</a-button>
        <span>仅统计和导出审核通过、符合平台规格的 SKU 素材。点击缺口可补图。</span>
      </a-space>
    </a-card>
    <GapGenerator ref="generator" :space-id="spaceId" @success="fetchData" />

    <SkuAssetBoard
      v-if="spaceId"
      ref="skuBoardRef"
      :spaceId="spaceId"
      :products="productList"
      :can-upload="canEditPicture"
      @generate="generator?.open($event)"
    />
    <!-- 商品管理 -->
    <a-card v-if="spaceId" class="product-card" size="small" :bordered="false">
      <template #title>
        <div class="board-title">
          <div class="title-left">
            <span>店铺 SKU</span>
            <a-tag color="blue" class="count-tag">{{ productList.length }}</a-tag>
          </div>
          <a-button type="link" size="small" @click="productModalOpen = true">
            <template #icon><PlusOutlined /></template>
            新建 SKU
          </a-button>
        </div>
      </template>
      <a-spin :spinning="productLoading">
        <a-empty
          v-if="!productLoading && productList.length === 0"
          description="还没有 SKU，先创建一个商品"
        >
          <a-button type="primary" size="small" @click="productModalOpen = true">新建 SKU</a-button>
        </a-empty>
        <div v-else class="product-tags">
          <a-tag
            v-for="item in productList"
            :key="item.id"
            class="product-tag"
            :color="selectedProductId === item.id ? 'blue' : 'default'"
            @click="onProductSelect(item.id)"
          >
            {{ item.sku }}
            <span class="product-title">{{ item.title }}</span>
          </a-tag>
        </div>
      </a-spin>
    </a-card>
    <div style="margin-bottom: 16px" />
    <!-- 搜索表单 -->
    <PictureSearchForm :onSearch="onSearch" />
    <div style="margin-bottom: 16px" />
    <!-- 按颜色搜索，跟其他搜索条件独立 -->
    <a-form-item v-if="spaceId" label="按主色筛选">
      <color-picker format="hex" @pureColorChange="onColorChange" />
    </a-form-item>
    <!-- 图片列表 -->
    <PictureList
      :dataList="dataList"
      :loading="loading"
      :showOp="true"
      :canEdit="canEditPicture"
      :canDelete="canDeletePicture"
      :onReload="fetchData"
    />
    <!-- 分页 -->
    <a-pagination
      style="text-align: right"
      v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize"
      :total="total"
      @change="onPageChange"
    />
    <BatchEditPictureModal
      ref="batchEditPictureModalRef"
      :spaceId="spaceId"
      :pictureList="dataList"
      :onSuccess="onBatchEditPictureSuccess"
    />
    <!-- 新建商品弹窗 -->
    <a-modal
      v-model:visible="productModalOpen"
      title="新建商品（SKU）"
      :confirm-loading="productSubmitting"
      @ok="handleProductSubmit"
    >
      <a-form layout="vertical">
        <a-form-item label="SKU 编码" required>
          <a-input v-model:value="productForm.sku" placeholder="如 SKU-A001" />
        </a-form-item>
        <a-form-item label="商品名称" required>
          <a-input v-model:value="productForm.title" placeholder="如 白色 T 恤 M 码" />
        </a-form-item>
        <a-form-item label="状态">
          <a-select
            v-model:value="productForm.status"
            :options="[
              { value: 0, label: '草稿' },
              { value: 1, label: '在售' },
              { value: 2, label: '停售' },
            ]"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, h, reactive, ref, watch } from 'vue'
import { getSpaceVoByIdUsingGet } from '@/api/spaceController.ts'
import { message } from 'ant-design-vue'
import {
  listPictureVoByPageUsingPost,
  searchPictureByColorUsingPost,
} from '@/api/pictureController.ts'
import { formatSize } from '@/utils'
import PictureList from '@/components/PictureList.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'
import { ColorPicker } from 'vue3-colorpicker'
import 'vue3-colorpicker/style.css'
import BatchEditPictureModal from '@/components/BatchEditPictureModal.vue'
import { BarChartOutlined, CloudUploadOutlined, EditOutlined, PlusOutlined, ShopOutlined, TeamOutlined } from '@ant-design/icons-vue'
import { SPACE_PERMISSION_ENUM, SPACE_TYPE_MAP } from '../constants/space.ts'
import request from '@/request'
import GapGenerator from '@/components/GapGenerator.vue'
import { PLATFORM_OPTIONS } from '@/constants/ecommerce'
import SkuAssetBoard from '@/components/SkuAssetBoard.vue'
import { addProductUsingPost, listProductUsingPost } from '@/api/ecommerce.ts'

interface Props {
  id: string | number
}

const props = defineProps<Props>()

/** 路由参数中的空间 id（保持字符串，避免雪花 id 精度丢失） */
const spaceId = computed(() => {
  if (props.id === undefined || props.id === null || props.id === '') {
    return undefined
  }
  return String(props.id)
})

const space = ref<API.SpaceVO>({})

// 空间容量使用百分比
const spaceUsagePercent = computed(() => {
  const used = space.value.totalSize ?? 0
  const max = space.value.maxSize ?? 0
  if (!max) {
    return 0
  }
  return ((used * 100) / max).toFixed(1)
})

// 通用权限检查函数
function createPermissionChecker(permission: string) {
  return computed(() => {
    return (space.value.permissionList ?? []).includes(permission)
  })
}

// 定义权限检查
const canManageSpaceUser = createPermissionChecker(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE)
const canUploadPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD)
const canEditPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDeletePicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)

// -------- 获取空间详情 --------
const fetchSpaceDetail = async () => {
  if (!spaceId.value) {
    return
  }
  try {
    const res = await getSpaceVoByIdUsingGet({
      id: spaceId.value as unknown as number,
    })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    } else {
      message.error('获取空间详情失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取空间详情失败：' + e.message)
  }
}

// --------- 获取图片列表 --------

// 定义数据
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(true)

// 搜索条件
const searchParams = ref<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

// 获取当前空间图片列表
const fetchData = async () => {
  if (!spaceId.value) {
    return
  }
  loading.value = true
  try {
    const params = {
      ...searchParams.value,
      // 雪花 id 必须用字符串传递，避免 Number 精度丢失
      spaceId: spaceId.value,
    } as API.PictureQueryRequest
    const res = await listPictureVoByPageUsingPost(params)
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = res.data.data.total ?? 0
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
  } catch (e: unknown) {
    const err = e as { message?: string }
    message.error('获取数据失败：' + (err.message ?? '网络异常'))
    console.error('fetchData error', e)
  } finally {
    loading.value = false
  }
}

/** 加载空间详情 + 图片列表 */
const loadPageData = async () => {
  if (!spaceId.value) {
    return
  }
  await Promise.all([fetchSpaceDetail(), fetchData(), fetchProductList()])
}

// 分页参数
const onPageChange = (page: number, pageSize: number) => {
  searchParams.value.current = page
  searchParams.value.pageSize = pageSize
  fetchData()
}

// 搜索
const onSearch = (newSearchParams: API.PictureQueryRequest) => {
  console.log('new', newSearchParams)

  searchParams.value = {
    ...searchParams.value,
    ...newSearchParams,
    current: 1,
  }
  console.log('searchparams', searchParams.value)
  fetchData()
}

// 按照颜色搜索
const onColorChange = async (color: string) => {
  if (!color || !spaceId.value) {
    return
  }
  loading.value = true
  try {
    const res = await searchPictureByColorUsingPost({
      picColor: color,
      spaceId: spaceId.value as unknown as number,
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data ?? []
      dataList.value = data
      total.value = data.length
    } else {
      message.error('获取数据失败，' + res.data.message)
    }
  } catch (e: unknown) {
    const err = e as { message?: string }
    message.error('获取数据失败：' + (err.message ?? '网络异常'))
  } finally {
    loading.value = false
  }
}

// ---- 批量编辑图片 -----
const batchEditPictureModalRef = ref()

// 批量编辑图片成功
const onBatchEditPictureSuccess = () => {
  fetchData()
}

// 打开批量编辑图片弹窗
const doBatchEdit = () => {
  if (batchEditPictureModalRef.value) {
    batchEditPictureModalRef.value.openModal()
  }
}

// ---------- 电商素材：商品管理 ----------

const productList = ref<API.Product[]>([])
const productLoading = ref(false)
const productModalOpen = ref(false)
const productSubmitting = ref(false)
const selectedProductId = ref<number | undefined>(undefined)

const productForm = reactive({
  sku: '',
  title: '',
  status: 0,
})

/**
 * 加载空间下的商品
 */
const fetchProductList = async () => {
  if (!spaceId.value) {
    productList.value = []
    return
  }
  productLoading.value = true
  try {
    const res = await listProductUsingPost({ spaceId: spaceId.value })
    if (res.data.code === 0 && res.data.data) {
      productList.value = res.data.data
    }
  } catch (error: any) {
    message.error('获取商品列表失败，' + error.message)
  } finally {
    productLoading.value = false
  }
}

// 空间 id 变化时重新加载页面数据
// 注意：必须放在 fetchProductList 声明之后，
// watch 的 immediate 回调会在 setup 同步执行，提前声明会触发 TDZ 报错
watch(
  spaceId,
  () => {
    loadPageData()
  },
  { immediate: true },
)

/**
 * 点击 SKU 标签筛选图片，再次点击取消筛选
 */
const onProductSelect = (productId?: number) => {
  if (selectedProductId.value === productId) {
    selectedProductId.value = undefined
  } else {
    selectedProductId.value = productId
  }
  searchParams.value = {
    ...searchParams.value,
    productId: selectedProductId.value,
    current: 1,
  }
  fetchData()
}

/**
 * 新建商品
 */
const handleProductSubmit = async () => {
  if (!spaceId.value) {
    return
  }
  if (!productForm.sku.trim()) {
    message.warning('SKU 编码不能为空')
    return
  }
  if (!productForm.title.trim()) {
    message.warning('商品名称不能为空')
    return
  }
  productSubmitting.value = true
  try {
    const res = await addProductUsingPost({
      spaceId: spaceId.value,
      sku: productForm.sku.trim(),
      title: productForm.title.trim(),
      status: productForm.status,
    })
    if (res.data.code === 0) {
      message.success('商品创建成功')
      productModalOpen.value = false
      productForm.sku = ''
      productForm.title = ''
      productForm.status = 0
      await fetchProductList()
      skuBoardRef.value?.reload()
    } else {
      message.error('创建商品失败，' + res.data.message)
    }
  } catch (error: any) {
    message.error('创建商品失败，' + error.message)
  } finally {
    productSubmitting.value = false
  }
}

// ---------- 电商素材：缺图看板 ----------

const skuBoardRef = ref()

const generator = ref<InstanceType<typeof GapGenerator>>()
const platforms = PLATFORM_OPTIONS.filter(p => p.value !== 'COMMON')
const platform = ref('AMAZON')
const exporting = ref(false)
const downloadZip = async () => {
  const target = platform.value
  const shop = spaceId.value
  if (!shop || exporting.value) return
  exporting.value = true
  try {
    const {data} = await request.get<Blob>('/api/picture/export', {
      params: {spaceId: shop, platform: target}, responseType: 'blob', timeout: 180000
    })
    if (!data.type.startsWith('application/zip')) {
      const error = JSON.parse(await data.text())
      message.error(error.message || '导出失败')
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(data)
    link.download = shop + '_' + target + '.zip'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  } catch {
    message.error('导出失败，请检查网络或稍后重试')
  } finally {
    exporting.value = false
  }
}
</script>

<style scoped>
#spaceDetailPage {
  margin-bottom: 16px;
}

/* ---------- 页头 ---------- */
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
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

.head-desc {
  margin: 0;
  font-size: 13px;
  color: var(--ec-text-secondary);
}

/* ---------- SKU 卡片 ---------- */
.board-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.count-tag {
  margin: 0;
  font-weight: 600;
}

.product-card {
  margin-bottom: 16px;
}

.product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-tag {
  margin: 0;
  cursor: pointer;
  padding: 5px 11px;
  border-radius: 6px;
  transition: all 0.18s;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.product-tag:hover {
  border-color: var(--ec-primary);
  transform: translateY(-1px);
}

.product-title {
  color: var(--ec-text-secondary);
  font-size: 12px;
  margin-left: 4px;
  font-family: inherit;
}
</style>
