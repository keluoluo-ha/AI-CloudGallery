<template>
  <a-modal
    class="ai-generate-modal"
    v-model:visible="visible"
    :footer="false"
    width="780px"
    @cancel="closeModal"
  >
    <!-- 标题栏 -->
    <template #title>
      <div class="modal-title">
        <div class="title-icon">
          <ThunderboltFilled />
        </div>
        <div>
          <div class="title-text">AI 素材生成</div>
          <div class="title-sub">基于原图生成符合各平台规范的商品图</div>
        </div>
      </div>
    </template>

    <a-alert
      type="warning"
      show-icon
      message="AI 生成素材将进入待审核队列，审核通过后方可用于上架"
      style="margin-bottom: 16px"
    />

    <a-row gutter="16">
      <a-col span="12">
        <div class="section-title">
          <span class="step-badge">原图</span>
          <a-select v-if="sources && sources.length > 1" style="width: 75%" :value="picture?.id"
            :disabled="polling || submitting || !!resultImageUrl" @change="selectSource">
            <a-select-option v-for="item in sources" :key="item.id" :value="item.id">
              {{ item.name || item.id }}
            </a-select-option>
          </a-select>
          <span v-else>原始图片</span>
        </div>
        <div class="preview-box">
          <img :src="picture?.url" :alt="picture?.name" class="preview-img" />
        </div>
      </a-col>
      <a-col span="12">
        <div class="section-title">
          <span class="step-badge is-accent">产出</span>
          生成结果
        </div>
        <div class="result-box">
          <img v-if="resultImageUrl" :src="resultImageUrl" alt="生成结果" class="preview-img" />
          <div v-else class="result-placeholder">
            <template v-if="polling">
              <a-spin />
              <div class="placeholder-text">{{ statusText }}</div>
              <div class="placeholder-hint">AI 正在处理，通常需要 10-30 秒</div>
            </template>
            <template v-else-if="taskFailed">
              <a-icon type="close-circle" class="failed-icon" />
              <div class="placeholder-text">生成失败</div>
            </template>
            <template v-else>
              <div class="placeholder-icon">
                <PictureOutlined />
              </div>
              <div class="placeholder-text">选择下方参数后点击生成</div>
            </template>
          </div>
        </div>
      </a-col>
    </a-row>

    <a-divider />

    <a-form layout="vertical">
      <a-form-item label="生成类型" required>
        <a-radio-group v-model:value="form.type" button-style="solid" class="type-group" @change="onTypeChange">
          <a-radio-button v-for="item in typeOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </a-radio-button>
        </a-radio-group>
      </a-form-item>

      <a-row :gutter="16">
        <a-col span="12">
          <a-form-item label="目标平台" required>
            <a-select v-model:value="form.platform" :options="platformOptions" />
          </a-form-item>
        </a-col>
        <a-col span="12">
          <a-form-item label="产出素材类型" required>
            <a-select v-model:value="form.assetType" :options="assetTypeOptions" />
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item v-if="form.type === AI_TASK_TYPE_ENUM.SCENE" label="场景模板">
        <a-radio-group v-model:value="form.template" class="template-group">
          <a-radio-button
            v-for="item in sceneTemplateOptions"
            :key="item.value"
            :value="item.value"
          >
            {{ item.label }}
          </a-radio-button>
        </a-radio-group>
      </a-form-item>

      <a-form-item v-if="currentSpec" label="平台合规要求">
        <div class="spec-box">
          <div class="spec-head">
            <div class="spec-platform">
              {{ currentSpec.platformName ?? form.platform }}
            </div>
            <a-tag v-if="currentSpec.needStrictReview" color="red">严格审核</a-tag>
            <a-tag v-else color="default">常规审核</a-tag>
          </div>
          <div class="spec-grid">
            <div class="spec-cell">
              <span class="spec-label">主图尺寸</span>
              <span class="spec-value">{{ currentSpec.mainWidth }} × {{ currentSpec.mainHeight }}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-label">附图尺寸</span>
              <span class="spec-value">{{ currentSpec.detailWidth }} × {{ currentSpec.detailHeight }}</span>
            </div>
            <div class="spec-cell">
              <span class="spec-label">体积上限</span>
              <span class="spec-value">{{ currentSpec.maxSizeMb }} MB</span>
            </div>
            <div class="spec-cell">
              <span class="spec-label">文件格式</span>
              <span class="spec-value">{{ currentSpec.format }}</span>
            </div>
          </div>
          <div class="spec-extra">
            <span class="spec-label">背景要求</span>
            <span class="spec-value">
              <a-tag :color="currentSpec.whiteBackgroundRequired ? 'red' : 'default'">
                {{ currentSpec.whiteBackgroundRequired ? '必须纯白底' : '无白底强制要求' }}
              </a-tag>
              <a-tag v-if="currentSpec.forbidCollage" color="orange">禁止拼图</a-tag>
              <a-tag v-if="currentSpec.hasCover" color="purple">
                需竖版封面 {{ currentSpec.coverWidth }}×{{ currentSpec.coverHeight }}
              </a-tag>
            </span>
          </div>
          <div v-if="currentSpec.hasCover" class="spec-extra">
            <span class="spec-label">标题安全区</span>
            <span class="spec-value">顶部 {{ currentSpec.titleSafeAreaPercent }}% 需留空</span>
          </div>
          <div class="spec-rule">{{ currentSpec.rule }}</div>
        </div>
      </a-form-item>

      <a-form-item v-if="taskError" label="失败原因">
        <a-alert type="error" show-icon :message="taskError" />
      </a-form-item>
    </a-form>

    <a-divider />

    <a-flex justify="center" gap="12">
      <a-button type="primary" size="large" :loading="submitting" @click="handleCreate">
        <template #icon><ThunderboltFilled /></template>
        {{ polling ? '生成中...' : '开始生成' }}
      </a-button>
      <a-button v-if="taskFailed" danger ghost size="large" @click="handleRetry">重试</a-button>
      <a-button v-if="resultImageUrl" size="large" @click="closeModal">完成</a-button>
    </a-flex>
  </a-modal>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { PictureOutlined, ThunderboltFilled } from '@ant-design/icons-vue'
import {
  createAiRenderTaskUsingPost,
  getAiRenderTaskUsingGet,
  listPlatformSpecUsingGet,
  retryAiRenderTaskUsingPost,
} from '@/api/ecommerce.ts'
import {
  AI_TASK_STATUS_MAP,
  AI_TASK_TYPE_ENUM,
  ASSET_TYPE_OPTIONS,
  PLATFORM_OPTIONS,
  SCENE_TEMPLATE_MAP,
} from '@/constants/ecommerce.ts'

interface Props {
  picture?: API.PictureVO
  sources?: API.PictureVO[]
  spaceId?: number | string | undefined
  /** 预填目标平台 */
  defaultPlatform?: string
  /** 预填产出素材类型 */
  defaultAssetType?: string
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()
const emit = defineEmits<{ selectSource: [picture: API.PictureVO] }>()
const selectSource = (id: unknown) => {
  const source = props.sources?.find(item => item.id === id)
  if (source) emit('selectSource', source)
}

const visible = ref(false)
const submitting = ref(false)
const polling = ref(false)
const taskFailed = ref(false)
const taskError = ref('')
const resultImageUrl = ref('')
const statusText = ref('排队中...')
const currentTaskId = ref<number>()

const form = reactive({
  type: AI_TASK_TYPE_ENUM.WHITE_BG as string,
  platform: 'AMAZON' as string,
  assetType: 'WHITE' as string,
  template: 'NORDIC' as string,
})

const typeOptions = [
  { value: AI_TASK_TYPE_ENUM.WHITE_BG, label: '白底合规图' },
  { value: AI_TASK_TYPE_ENUM.REMOVE_BG, label: '智能抠图' },
  { value: AI_TASK_TYPE_ENUM.SCENE, label: 'AI 场景图' },
]

const platformOptions = PLATFORM_OPTIONS
const assetTypeOptions = ASSET_TYPE_OPTIONS

const sceneTemplateOptions = Object.keys(SCENE_TEMPLATE_MAP).map((key) => ({
  value: key,
  label: SCENE_TEMPLATE_MAP[key],
}))

// 平台规格，用于展示当前平台的要求
const specList = ref<API.PlatformSpecVO[]>([])
const currentSpec = computed(() =>
  specList.value.find((item) => item.platform === form.platform),
)

// 生成类型变化时，自动带出对应的素材类型
const onTypeChange = () => {
  if (form.type === AI_TASK_TYPE_ENUM.WHITE_BG) {
    form.assetType = 'WHITE'
  } else if (form.type === AI_TASK_TYPE_ENUM.SCENE) {
    form.assetType = 'SCENE'
  } else {
    form.assetType = 'WHITE'
  }
}

// 拉取平台规格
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

// 提交生成任务
const handleCreate = async () => {
  if (!props.picture?.id) {
    message.warning('该 SKU 还没有可用原图，请先上传一张原图后再生成')
    return
  }
  submitting.value = true
  taskFailed.value = false
  taskError.value = ''
  resultImageUrl.value = ''
  try {
    const res = await createAiRenderTaskUsingPost({
      sourcePictureId: props.picture.id,
      type: form.type,
      platform: form.platform,
      assetType: form.assetType,
      template: form.type === AI_TASK_TYPE_ENUM.SCENE ? form.template : undefined,
    })
    if (res.data.code === 0 && res.data.data) {
      message.success('任务已提交，正在生成中...')
      currentTaskId.value = res.data.data
      startPolling()
    } else {
      message.error('提交任务失败，' + res.data.message)
    }
  } catch (error: any) {
    message.error('提交任务失败，' + error.message)
  } finally {
    submitting.value = false
  }
}

// 轮询定时器
let pollingTimer: ReturnType<typeof setInterval> | null = null

const startPolling = () => {
  clearPolling()
  polling.value = true
  pollingTimer = setInterval(async () => {
    if (!currentTaskId.value) {
      return
    }
    try {
      const res = await getAiRenderTaskUsingGet({ taskId: currentTaskId.value })
      if (res.data.code === 0 && res.data.data) {
        const task = res.data.data
        statusText.value = task.statusText ?? AI_TASK_STATUS_MAP[task.status ?? 0] ?? '处理中...'
        if (task.status === 2) {
          // 成功
          clearPolling()
          resultImageUrl.value = task.resultPictureUrl ?? ''
          if (resultImageUrl.value) {
            message.success('生成成功，素材已进入待审核队列')
            props.onSuccess?.({
              id: task.resultPictureId,
              url: resultImageUrl.value,
              productId: props.picture?.productId,
              assetType: task.assetType,
              platform: task.platform,
              sourceId: props.picture?.id,
            } as API.PictureVO)
          } else {
            message.warning('生成成功，但未取到图片地址')
          }
        } else if (task.status === 3) {
          // 失败
          clearPolling()
          taskFailed.value = true
          taskError.value = task.errorMessage ?? '未知原因'
          statusText.value = '生成失败'
        }
      }
    } catch (error: any) {
      console.error('轮询任务状态失败', error)
      clearPolling()
      taskFailed.value = true
      taskError.value = error.message ?? '轮询异常'
    }
  }, 3000)
}

const clearPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
  polling.value = false
}

// 重试失败任务
const handleRetry = async () => {
  if (!currentTaskId.value) {
    return
  }
  submitting.value = true
  try {
    const res = await retryAiRenderTaskUsingPost({ taskId: currentTaskId.value })
    if (res.data.code === 0) {
      message.success('已重新提交')
      taskFailed.value = false
      taskError.value = ''
      startPolling()
    } else {
      message.error('重试失败，' + res.data.message)
    }
  } catch (error: any) {
    message.error('重试失败，' + error.message)
  } finally {
    submitting.value = false
  }
}

/**
 * 打开弹窗
 * @param preset 预填参数（平台 / 素材类型），不传则用 props 默认值
 */
const openModal = (preset?: { platform?: string; assetType?: string }) => {
  visible.value = true
  taskFailed.value = false
  taskError.value = ''
  resultImageUrl.value = ''
  // 预填目标平台
  const platform = preset?.platform || props.defaultPlatform
  if (platform) {
    form.platform = platform
  }
  // 预填素材类型
  const assetType = preset?.assetType || props.defaultAssetType
  if (assetType) {
    form.assetType = assetType
    // 生成类型与素材类型保持一致
    if (assetType === 'WHITE' || assetType === 'MAIN') {
      form.type = AI_TASK_TYPE_ENUM.WHITE_BG
    } else if (assetType === 'SCENE') {
      form.type = AI_TASK_TYPE_ENUM.SCENE
    }
  }
  fetchSpecList()
}

const closeModal = () => {
  visible.value = false
  clearPolling()
}

defineExpose({
  openModal,
})
</script>

<style scoped>
/* ---------- 标题 ---------- */
.modal-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--ec-accent) 0%, #ffa26b 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  flex-shrink: 0;
}

.title-text {
  font-size: 16px;
  font-weight: 700;
  color: var(--ec-text);
  line-height: 1.3;
}

.title-sub {
  font-size: 12px;
  color: var(--ec-text-tertiary);
  font-weight: 400;
}

/* ---------- 区块 ---------- */
.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--ec-text);
  font-size: 14px;
}

.step-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 20px;
  padding: 0 7px;
  border-radius: 4px;
  background: var(--ec-primary-bg);
  color: var(--ec-primary);
  font-size: 11px;
  font-weight: 700;
}

.step-badge.is-accent {
  background: var(--ec-accent-bg);
  color: var(--ec-accent);
}

/* ---------- 预览 ---------- */
.preview-box,
.result-box {
  min-height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--ec-radius);
  border: 1px solid var(--ec-border);
  background: #fafbfd;
  overflow: hidden;
}

.result-box {
  border-style: dashed;
}

.preview-img {
  width: 100%;
  height: 250px;
  object-fit: contain;
}

.result-placeholder {
  text-align: center;
  color: var(--ec-text-tertiary);
  padding: 16px;
}

.placeholder-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #eef1f5;
  color: #b6c0cd;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 10px;
}

.failed-icon {
  font-size: 34px;
  color: var(--ec-danger);
  margin-bottom: 8px;
}

.placeholder-text {
  font-size: 13px;
  font-weight: 500;
}

.placeholder-hint {
  font-size: 11px;
  margin-top: 4px;
  color: #aeb8c4;
}

/* ---------- 类型选择 ---------- */
.type-group {
  display: flex;
  width: 100%;
}

.type-group :deep(.ant-radio-button-wrapper) {
  flex: 1;
  text-align: center;
  height: 36px;
  line-height: 34px;
}

.template-group {
  display: flex;
  flex-wrap: wrap;
}

/* ---------- 规范卡片 ---------- */
.spec-box {
  background: #fafbfd;
  border: 1px solid var(--ec-border);
  border-radius: var(--ec-radius-sm);
  padding: 14px 16px;
}

.spec-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px dashed var(--ec-border);
}

.spec-platform {
  font-size: 14px;
  font-weight: 700;
  color: var(--ec-primary);
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px 16px;
}

.spec-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.spec-label {
  font-size: 11px;
  color: var(--ec-text-tertiary);
}

.spec-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--ec-text);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.spec-extra {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
}

.spec-extra .spec-label {
  min-width: 60px;
  padding-top: 2px;
}

.spec-rule {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--ec-border);
  font-size: 12px;
  color: var(--ec-text-secondary);
  line-height: 1.7;
}
</style>
