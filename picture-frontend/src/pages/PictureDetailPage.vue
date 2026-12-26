<template>
  <div id="pictureDetailPage">
    <a-row :gutter="[16, 16]">
      <!-- 图片预览 -->
      <a-col :sm="24" :md="16" :xl="18">
        <a-card title="素材预览" class="preview-card">
          <div class="preview-tags">
            <a-tag v-if="picture.platform" color="blue">
              {{ PLATFORM_MAP[picture.platform] ?? picture.platform }}
            </a-tag>
            <a-tag v-if="picture.assetType" color="cyan">
              {{ ASSET_TYPE_MAP[picture.assetType] ?? picture.assetType }}
            </a-tag>
            <a-tag v-if="picture.sourceId" color="orange">AI 衍生素材</a-tag>
          </div>
          <a-image :src="picture.url" style="max-height: 600px; object-fit: contain" />
        </a-card>
      </a-col>
      <!-- 图片信息区域 -->
      <a-col :sm="24" :md="8" :xl="6">
        <a-card title="素材信息">
          <a-descriptions :column="1">
            <a-descriptions-item label="上传者">
              <a-space>
                <a-avatar :size="24" :src="picture.user?.userAvatar" />
                <div>{{ picture.user?.userName }}</div>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="素材名称">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>
            <a-descriptions-item label="简介">
              {{ picture.introduction ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="分类">
              {{ picture.category ?? '默认' }}
            </a-descriptions-item>
            <a-descriptions-item label="标签">
              <a-tag v-for="tag in picture.tags" :key="tag">
                {{ tag }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="格式">
              {{ picture.picFormat ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽度">
              {{ picture.picWidth ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="高度">
              {{ picture.picHeight ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽高比">
              {{ picture.picScale ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="大小">
              {{ formatSize(picture.picSize) }}
            </a-descriptions-item>
            <a-descriptions-item label="主色调">
              <a-space>
                {{ picture.picColor ?? '-' }}
                <div
                  v-if="picture.picColor"
                  :style="{
                    width: '16px',
                    height: '16px',
                    backgroundColor: toHexColor(picture.picColor),
                  }"
                />
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="浏览量">
              {{ picture.viewCount ?? 0 }}
            </a-descriptions-item>
            <a-descriptions-item v-if="picture.productId" label="归属 SKU">
              <a-space wrap>
                <a-tag color="blue" class="sku-tag">SKU</a-tag>
                <span class="sku-text">{{ picture.productId }}</span>
                <a-tag v-if="picture.assetType" color="cyan">
                  {{ ASSET_TYPE_MAP[picture.assetType] ?? picture.assetType }}
                </a-tag>
                <a-tag v-if="picture.platform" color="purple">
                  {{ PLATFORM_MAP[picture.platform] ?? picture.platform }}
                </a-tag>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item v-if="picture.sourceId" label="来源原图">
              <a-space>
                <a-tag color="orange">衍生素材</a-tag>
                <a-button type="link" size="small" @click="goSourcePicture">
                  查看原图
                </a-button>
              </a-space>
            </a-descriptions-item>
          </a-descriptions>
          <!-- 图片操作 -->
          <a-space wrap>
            <a-button type="primary" @click="doDownload">
              下载原图
              <template #icon>
                <DownloadOutlined />
              </template>
            </a-button>
            <a-button :icon="h(ShareAltOutlined)" type="primary" ghost @click="doShare">
              分享
            </a-button>
            <a-button v-if="canEdit" :icon="h(EditOutlined)" type="default" @click="doEdit">
              编辑
            </a-button>
            <a-button v-if="canEdit" type="primary" ghost :icon="h(ThunderboltFilled)" @click="doAiGenerate">
              AI 素材生成
            </a-button>
            <a-button v-if="canDelete" :icon="h(DeleteOutlined)" danger @click="doDelete">
              删除
            </a-button>
          </a-space>
          <AiGenerateModal
            ref="aiGenerateModalRef"
            :picture="picture"
            :spaceId="picture.spaceId"
            :onSuccess="onAiGenerateSuccess"
          />
        </a-card>
      </a-col>
    </a-row>
    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { deletePictureUsingPost, getPictureVoByIdUsingGet } from '@/api/pictureController.ts'
import { reportPictureViewUsingPost } from '@/api/picture.ts'
import { message } from 'ant-design-vue'
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ShareAltOutlined,
  ThunderboltFilled,
} from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { downloadImage, formatSize, toHexColor } from '@/utils'
import ShareModal from '@/components/ShareModal.vue'
import { SPACE_PERMISSION_ENUM } from '@/constants/space.ts'
import AiGenerateModal from '@/components/AiGenerateModal.vue'
import { ASSET_TYPE_MAP, PLATFORM_MAP } from '@/constants/ecommerce.ts'

interface Props {
  id: string | number
}

const props = defineProps<Props>()
const picture = ref<API.PictureVO>({})

// 通用权限检查函数
function createPermissionChecker(permission: string) {
  return computed(() => {
    return (picture.value.permissionList ?? []).includes(permission)
  })
}

// 定义权限检查
const canEdit = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDelete = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)

// 获取图片详情
const fetchPictureDetail = async () => {
  try {
    const res = await getPictureVoByIdUsingGet({
      id: props.id,
    })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
    } else {
      message.error('获取图片详情失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取图片详情失败：' + e.message)
  }
}

onMounted(() => {
  fetchPictureDetail()
  // 上报浏览量：失败静默忽略，不影响详情页展示
  reportPictureView()
})

// 上报浏览量（异步计数，失败静默忽略）
const reportPictureView = async () => {
  try {
    await reportPictureViewUsingPost(props.id)
  } catch (e) {
    // 静默忽略
  }
}

const router = useRouter()

// 编辑
const doEdit = () => {
  router.push({
    path: '/add_picture',
    query: {
      id: picture.value.id,
      spaceId: picture.value.spaceId,
    },
  })
}

// 删除数据
const doDelete = async () => {
  const id = picture.value.id
  if (!id) {
    return
  }
  const res = await deletePictureUsingPost({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
  } else {
    message.error('删除失败')
  }
}

// 下载图片
const doDownload = () => {
  downloadImage(picture.value.url)
}

// ----- AI 素材生成 -----
const aiGenerateModalRef = ref()

const doAiGenerate = () => {
  aiGenerateModalRef.value?.openModal()
}

// AI 生成成功后刷新详情（可能已生成衍生物）
const onAiGenerateSuccess = () => {
  fetchPictureDetail()
}

// 跳转到来源原图
const goSourcePicture = () => {
  if (!picture.value.sourceId) {
    return
  }
  router.push({
    path: '/picture',
    query: {
      id: picture.value.sourceId,
    },
  })
}

// ----- 分享操作 ----
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()
// 分享
const doShare = () => {
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.value.id}`
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}
</script>

<style scoped>
#pictureDetailPage {
  margin-bottom: 16px;
}

.preview-tags {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.sku-tag {
  margin: 0;
  font-weight: 700;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.sku-text {
  font-family: 'SFMono-Regular', Consolas, monospace;
  color: var(--ec-text-secondary);
  font-size: 13px;
}
</style>
