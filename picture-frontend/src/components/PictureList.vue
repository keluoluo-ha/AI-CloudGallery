<template>
  <div class="picture-list">
    <!-- 图片列表 -->
    <a-list
      :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
      :data-source="dataList"
      :loading="loading"
    >
      <template #renderItem="{ item: picture }">
        <a-list-item style="padding: 0">
          <!-- 单张图片 -->
          <a-card hoverable class="material-card" @click="doClickPicture(picture)">
            <template #cover>
              <div class="cover-wrap">
                <img
                  :alt="picture.name"
                  :src="getPictureDisplayUrl(picture)"
                  class="cover-img"
                />
                <!-- 左上角：平台徽标 -->
                <div v-if="picture.platform" class="cover-platform">
                  {{ PLATFORM_MAP[picture.platform] ?? picture.platform }}
                </div>
                <!-- 右上角：素材类型 -->
                <div v-if="picture.assetType" class="cover-asset">
                  {{ ASSET_TYPE_MAP[picture.assetType] ?? picture.assetType }}
                </div>
                <!-- 右下角：衍生标记 -->
                <div v-if="picture.sourceId" class="cover-derived">AI 衍生</div>
              </div>
            </template>
            <a-card-meta :title="picture.name">
              <template #description>
                <div class="meta">
                  <!-- SKU 行 -->
                  <div class="sku-row">
                    <a-tag v-if="picture.productId" color="blue" class="sku-tag">
                      SKU
                    </a-tag>
                    <span class="sku-text">{{ picture.productId ?? '未绑定 SKU' }}</span>
                  </div>
                  <!-- 标签行 -->
                  <div class="tag-row">
                    <a-tag v-if="picture.category" color="green">
                      {{ picture.category }}
                    </a-tag>
                    <a-tag v-for="tag in picture.tags" :key="tag">
                      {{ tag }}
                    </a-tag>
                    <span v-if="!picture.category && !(picture.tags && picture.tags.length)" class="no-tag">
                      暂无标签
                    </span>
                  </div>
                </div>
              </template>
            </a-card-meta>
            <template v-if="showOp" #actions>
              <ShareAltOutlined @click="(e) => doShare(picture, e)" />
              <SearchOutlined @click="(e) => doSearch(picture, e)" />
              <EditOutlined v-if="canEdit" @click="(e) => doEdit(picture, e)" />
              <DeleteOutlined v-if="canDelete" @click="(e) => doDelete(picture, e)" />
            </template>
          </a-card>
        </a-list-item>
      </template>
    </a-list>
    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { deletePictureUsingPost } from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import ShareModal from '@/components/ShareModal.vue'
import { getPictureDisplayUrl } from '@/utils'
import { ref } from 'vue'
import { ASSET_TYPE_MAP, PLATFORM_MAP } from '@/constants/ecommerce.ts'

interface Props {
  dataList?: API.PictureVO[]
  loading?: boolean
  showOp?: boolean
  canEdit?: boolean
  canDelete?: boolean
  onReload?: () => void
}

const props = withDefaults(defineProps<Props>(), {
  dataList: () => [],
  loading: false,
  showOp: false,
  canEdit: false,
  canDelete: false,
})

const router = useRouter()
// 跳转至图片详情页
const doClickPicture = (picture: API.PictureVO) => {
  router.push({
    path: `/picture/${picture.id}`,
  })
}

// 搜索
const doSearch = (picture: API.PictureVO, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  // 打开新的页面
  window.open(`/search_picture?pictureId=${picture.id}`)
}

// 编辑
const doEdit = (picture: API.PictureVO, e: Event) => {
  // 阻止冒泡
  e.stopPropagation()
  // 打开新的页面
  router.push({
    path: '/add_picture',
    query: {
      id: picture.id,
      spaceId: picture.spaceId,
    },
  })
}

// 删除
const doDelete = async (picture: API.PictureVO, e: Event) => {
  e.stopPropagation()
  if (!picture.id) {
    return
  }
  const res = await deletePictureUsingPost({ id: picture.id })
  if (res.data.code === 0) {
    message.success('删除成功')
    props.onReload?.()
  } else {
    message.error('删除失败')
  }
}

// ----- 分享 -----
const shareModalRef = ref()
const shareLink = ref<string>('')

const doShare = (picture: API.PictureVO, e: Event) => {
  e.stopPropagation()
  shareLink.value = `${window.location.origin}/picture/${picture.id}`
  shareModalRef.value?.openModal()
}
</script>

<style scoped>
.material-card {
  overflow: hidden;
  transition: box-shadow 0.2s, transform 0.2s;
}

.material-card:hover {
  box-shadow: var(--ec-shadow-hover);
  transform: translateY(-2px);
}

/* ---------- 封面 ---------- */
.cover-wrap {
  position: relative;
  background: #f7f8fa;
}

.cover-img {
  height: 180px;
  width: 100%;
  object-fit: cover;
  display: block;
}

.cover-platform {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(26, 86, 219, 0.92);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
  backdrop-filter: blur(2px);
  letter-spacing: 0.2px;
}

.cover-asset {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(255, 255, 255, 0.94);
  color: var(--ec-text);
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid var(--ec-border);
}

.cover-derived {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(255, 122, 69, 0.95);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 4px;
}

/* ---------- meta ---------- */
.meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sku-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sku-tag {
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.sku-text {
  font-size: 12px;
  color: var(--ec-text-secondary);
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.no-tag {
  font-size: 12px;
  color: var(--ec-text-tertiary);
}
</style>
