<template>
  <div id="addPicturePage">
    <!-- 页头 -->
    <div class="page-head">
      <div class="head-left">
        <div class="head-icon"><CloudUploadOutlined /></div>
        <div>
          <h2 class="head-title">
            {{ route.query?.id ? '编辑素材' : '上传商品素材' }}
          </h2>
          <p class="head-desc">
            绑定 SKU 与目标平台后，可按平台规范校验并批量生成合规图
          </p>
        </div>
      </div>
      <a-button v-if="spaceId" @click="goSpace">
        <template #icon><ShopOutlined /></template>
        返回店铺
      </a-button>
    </div>

    <!-- 步骤指示 -->
    <a-steps :current="picture ? 2 : 1" size="small" class="steps-bar">
      <a-step title="上传图片" description="选择本地文件或链接" />
      <a-step title="绑定素材" description="关联 SKU 与目标平台" />
      <a-step title="保存归档" description="入库并可生成合规图" />
    </a-steps>

    <a-row :gutter="16">
      <!-- 左侧：上传 -->
      <a-col :xs="24" :lg="14">
        <a-card title="素材源文件" size="small" class="block-card">
          <a-tabs v-model:activeKey="uploadType">
            <a-tab-pane key="file" tab="本地文件">
              <PictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
            </a-tab-pane>
            <a-tab-pane key="url" tab="图片链接" force-render>
              <UrlPictureUpload :picture="picture" :spaceId="spaceId" :onSuccess="onSuccess" />
            </a-tab-pane>
          </a-tabs>

          <!-- 图片编辑 -->
          <div v-if="picture" class="edit-bar">
            <a-space size="middle" wrap>
              <a-button :icon="h(EditOutlined)" @click="doEditPicture">裁剪</a-button>
              <a-button :icon="h(FullscreenOutlined)" @click="doImagePainting">AI 扩图</a-button>
              <a-button type="primary" ghost :icon="h(ThunderboltFilled)" @click="doAiGenerate">
                AI 素材生成
              </a-button>
            </a-space>
          </div>
        </a-card>
      </a-col>

      <!-- 右侧：绑定信息 -->
      <a-col :xs="24" :lg="10">
        <a-card title="素材归属与规范" size="small" class="block-card">
          <a-form
            v-if="picture"
            name="pictureForm"
            layout="vertical"
            :model="pictureForm"
            @finish="handleSubmit"
          >
            <a-form-item name="name" label="素材名称">
              <a-input v-model:value="pictureForm.name" placeholder="如 白色T恤_主图_01" allow-clear />
            </a-form-item>

            <a-form-item name="productId" label="归属商品（SKU）">
              <a-select
                v-model:value="pictureForm.productId"
                placeholder="选择商品，可不选"
                :options="productOptions"
                show-search
                optionFilterProp="label"
                allow-clear
                :loading="productLoading"
              />
            </a-form-item>

            <a-row :gutter="12">
              <a-col span="12">
                <a-form-item name="assetType" label="素材类型">
                  <a-select
                    v-model:value="pictureForm.assetType"
                    placeholder="选择类型"
                    :options="assetTypeOptions"
                    allow-clear
                  />
                </a-form-item>
              </a-col>
              <a-col span="12">
                <a-form-item name="platform" label="目标平台">
                  <a-select
                    v-model:value="pictureForm.platform"
                    placeholder="选择平台"
                    :options="platformOptions"
                    allow-clear
                  />
                </a-form-item>
              </a-col>
            </a-row>

            <!-- 平台规范 -->
            <div v-if="currentSpec" class="spec-box">
              <div class="spec-head">
                <span class="spec-title">{{ currentSpec.platformName ?? pictureForm.platform }} 规范</span>
                <a-tag v-if="currentSpec.whiteBackgroundRequired" color="red">需纯白底</a-tag>
                <a-tag v-if="currentSpec.forbidCollage" color="orange">禁止拼图</a-tag>
              </div>
              <div class="spec-row">
                <span class="spec-label">主图尺寸</span>
                <span class="spec-value">{{ currentSpec.mainWidth }}×{{ currentSpec.mainHeight }}</span>
              </div>
              <div class="spec-row">
                <span class="spec-label">体积上限</span>
                <span class="spec-value">{{ currentSpec.maxSizeMb }} MB</span>
              </div>
              <div v-if="currentSpec.hasCover" class="spec-row">
                <span class="spec-label">竖版封面</span>
                <span class="spec-value">{{ currentSpec.coverWidth }}×{{ currentSpec.coverHeight }}</span>
              </div>
            </div>
            <div v-else class="spec-box spec-box-empty">
              选择目标平台后，这里会显示该平台的合规要求
            </div>

            <a-form-item name="category" label="分类" style="margin-top: 16px">
              <a-auto-complete
                v-model:value="pictureForm.category"
                placeholder="如 服饰 / 3C / 家居"
                :options="categoryOptions"
                allow-clear
              />
            </a-form-item>
            <a-form-item name="tags" label="标签">
              <a-select
                v-model:value="pictureForm.tags"
                mode="tags"
                placeholder="如 新品, 夏季, 主图"
                :options="tagOptions"
                allow-clear
              />
            </a-form-item>
            <a-form-item name="introduction" label="备注">
              <a-textarea
                v-model:value="pictureForm.introduction"
                placeholder="拍摄角度、光线等补充说明"
                :auto-size="{ minRows: 2, maxRows: 4 }"
                allow-clear
              />
            </a-form-item>
            <a-form-item>
              <a-button type="primary" html-type="submit" block size="large">
                保存素材
              </a-button>
            </a-form-item>
          </a-form>

          <a-empty v-else description="请先上传图片" />
        </a-card>
      </a-col>
    </a-row>

    <ImageCropper
      ref="imageCropperRef"
      :imageUrl="picture?.url"
      :picture="picture"
      :spaceId="spaceId"
      :space="space"
      :onSuccess="onCropSuccess"
    />
    <ImageOutPainting
      ref="imageOutPaintingRef"
      :picture="picture"
      :spaceId="spaceId"
      :onSuccess="onImageOutPaintingSuccess"
    />
    <AiGenerateModal
      ref="aiGenerateModalRef"
      :picture="picture"
      :spaceId="spaceId"
      :onSuccess="onAiGenerateSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import PictureUpload from '@/components/PictureUpload.vue'
import { computed, h, onMounted, reactive, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import {
  editPictureUsingPost,
  getPictureVoByIdUsingGet,
  listPictureTagCategoryUsingGet,
} from '@/api/pictureController.ts'
import { useRoute, useRouter } from 'vue-router'
import UrlPictureUpload from '@/components/UrlPictureUpload.vue'
import ImageCropper from '@/components/ImageCropper.vue'
import ImageOutPainting from '@/components/ImageOutPainting.vue'
import { getSpaceVoByIdUsingGet } from '@/api/spaceController.ts'
import AiGenerateModal from '@/components/AiGenerateModal.vue'
import {
  CloudUploadOutlined,
  EditOutlined,
  FullscreenOutlined,
  ShopOutlined,
  ThunderboltFilled,
} from '@ant-design/icons-vue'
import { listPlatformSpecUsingGet, listProductUsingPost } from '@/api/ecommerce.ts'
import { ASSET_TYPE_OPTIONS, PLATFORM_OPTIONS } from '@/constants/ecommerce.ts'

const router = useRouter()
const route = useRoute()

const picture = ref<API.PictureVO>()
const pictureForm = reactive<API.PictureEditRequest>({})
const uploadType = ref<'file' | 'url'>('file')
// 空间 id
const spaceId = computed(() => {
  const value = route.query?.spaceId
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  return Array.isArray(value) ? String(value[0]) : String(value)
})

/**
 * 图片上传成功
 * @param newPicture
 */
const onSuccess = (newPicture: API.PictureVO) => {
  picture.value = newPicture
  pictureForm.name = newPicture.name
}

/**
 * 提交表单
 * @param values
 */
const handleSubmit = async (values: any) => {
  console.log(values)
  const pictureId = picture.value?.id
  if (!pictureId) {
    return
  }
  const res = await editPictureUsingPost({
    id: pictureId,
    spaceId: spaceId.value,
    ...values,
  })
  // 操作成功
  if (res.data.code === 0 && res.data.data) {
    message.success('创建成功')
    // 跳转到图片详情页
    router.push({
      path: `/picture/${pictureId}`,
    })
  } else {
    message.error('创建失败，' + res.data.message)
  }
}

const categoryOptions = ref<{ value: string; label: string }[]>([])
const tagOptions = ref<{ value: string; label: string }[]>([])

/**
 * 获取标签和分类选项
 * @param values
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategoryUsingGet()
  if (res.data.code === 0 && res.data.data) {
    tagOptions.value = (res.data.data.tagList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: string) => {
      return {
        value: data,
        label: data,
      }
    })
  } else {
    message.error('获取标签分类列表失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})

// 获取老数据
const getOldPicture = async () => {
  // 获取到 id
  const rawId = route.query?.id
  if (rawId) {
    const id = Array.isArray(rawId) ? rawId[0] : rawId
    const res = await getPictureVoByIdUsingGet({
      id: String(id),
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      picture.value = data
      pictureForm.name = data.name
      pictureForm.introduction = data.introduction
      pictureForm.category = data.category
      pictureForm.tags = data.tags
      // 回填电商素材绑定信息
      pictureForm.productId = data.productId
      pictureForm.assetType = data.assetType
      pictureForm.platform = data.platform
      pictureForm.lang = data.lang
    }
  }
}

onMounted(() => {
  getOldPicture()
})

// ----- 图片编辑器引用 ------
const imageCropperRef = ref()

// 编辑图片
const doEditPicture = async () => {
  imageCropperRef.value?.openModal()
}

// 编辑成功事件
const onCropSuccess = (newPicture: API.PictureVO) => {
  picture.value = newPicture
}

// ----- AI 扩图引用 -----
const imageOutPaintingRef = ref()

// 打开 AI 扩图弹窗
const doImagePainting = async () => {
  imageOutPaintingRef.value?.openModal()
}

// AI 扩图保存事件
const onImageOutPaintingSuccess = (newPicture: API.PictureVO) => {
  picture.value = newPicture
}

// ----- AI 素材生成引用 -----
const aiGenerateModalRef = ref()

// 打开 AI 素材生成弹窗
const doAiGenerate = async () => {
  aiGenerateModalRef.value?.openModal()
}

// AI 素材生成成功
const onAiGenerateSuccess = () => {
  // 产物已落库为待审核素材，刷新商品列表即可看到
  fetchProductList()
}

// 返回店铺详情
const goSpace = () => {
  if (spaceId.value) {
    router.push({ path: `/space/${spaceId.value}` })
  }
}

// ----- 电商素材绑定 -----
const productOptions = ref<{ value: number; label: string }[]>([])
const productLoading = ref(false)
const specList = ref<API.PlatformSpecVO[]>([])

const assetTypeOptions = ASSET_TYPE_OPTIONS
const platformOptions = PLATFORM_OPTIONS

// 当前选中平台的规范
const currentSpec = computed(() =>
  specList.value.find((item) => item.platform === pictureForm.platform),
)

/**
 * 加载空间下的商品列表
 */
const fetchProductList = async () => {
  if (!spaceId.value) {
    productOptions.value = []
    return
  }
  productLoading.value = true
  try {
    const res = await listProductUsingPost({ spaceId: spaceId.value })
    if (res.data.code === 0 && res.data.data) {
      if (!route.query.id && route.query.productId) {
        pictureForm.productId = res.data.data.find(item => String(item.id) === route.query.productId)?.id
      }
      productOptions.value = res.data.data.map((item) => ({
        value: item.id!,
        label: item.sku ? `${item.sku} ${item.title ?? ''}`.trim() : item.title ?? String(item.id),
      }))
    }
  } catch (error) {
    console.error('获取商品列表失败', error)
  } finally {
    productLoading.value = false
  }
}

/**
 * 加载平台规格
 */
const fetchSpecList = async () => {
  try {
    const res = await listPlatformSpecUsingGet()
    if (res.data.code === 0 && res.data.data) {
      specList.value = res.data.data
    }
  } catch (error) {
    console.error('获取平台规格失败', error)
  }
}

// 获取空间信息
const space = ref<API.SpaceVO>()

// 获取空间信息
const fetchSpace = async () => {
  // 获取数据
  if (spaceId.value) {
    const res = await getSpaceVoByIdUsingGet({
      id: spaceId.value,
    })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    }
  }
}

watchEffect(() => {
  fetchSpace()
  fetchProductList()
  fetchSpecList()
})

// </script>

<style scoped>
#addPicturePage {
  max-width: 1280px;
  margin: 0 auto;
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
  font-size: 22px;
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

/* ---------- 步骤 ---------- */
.steps-bar {
  margin-bottom: 20px;
  background: #fff;
  border: 1px solid var(--ec-border);
  border-radius: var(--ec-radius);
  padding: 18px 24px;
  box-shadow: var(--ec-shadow);
}

/* ---------- 卡片 ---------- */
.block-card {
  height: 100%;
}

#addPicturePage .edit-bar {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--ec-border);
}

/* ---------- 规范 ---------- */
.spec-box {
  background: #fafbfd;
  border: 1px solid var(--ec-border);
  border-radius: var(--ec-radius-sm);
  padding: 12px 14px;
}

.spec-box-empty {
  color: var(--ec-text-tertiary);
  font-size: 12px;
  text-align: center;
  padding: 20px 14px;
  border-style: dashed;
  background: #fcfdfe;
}

.spec-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px dashed var(--ec-border);
}

.spec-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ec-primary);
  margin-right: 2px;
}

.spec-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
  font-size: 13px;
}

.spec-label {
  color: var(--ec-text-tertiary);
  font-size: 12px;
}

.spec-value {
  color: var(--ec-text);
  font-weight: 600;
}
</style>
