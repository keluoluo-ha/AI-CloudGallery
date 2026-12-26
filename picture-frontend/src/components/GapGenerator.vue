<template>
  <AiGenerateModal :key="String(spaceId)" ref="modal" :space-id="spaceId" :picture="picture" :sources="choices" @select-source="picture = $event"
    :on-success="() => emit('success')" />
</template>
<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { listProductPictureUsingPost } from '@/api/ecommerce'
import AiGenerateModal from './AiGenerateModal.vue'

const props = defineProps<{spaceId?: number | string}>()
const emit = defineEmits(['success'])
const modal = ref<InstanceType<typeof AiGenerateModal>>()
const picture = ref<API.PictureVO>()
const choices = ref<API.PictureVO[]>([])
let version = 0
const open = async (gap: API.SpaceMissingAnalyzeResponse) => {
  const spaceId = props.spaceId
  if (!spaceId || !gap.productId || !gap.platform || !gap.assetType) return
  const ticket = ++version
  try {
    const { data } = await listProductPictureUsingPost({spaceId, productId: gap.productId, originalsOnly: true})
    if (ticket !== version || props.spaceId !== spaceId) return
    if (data.code !== 0) throw new Error(data.message)
    const sources = data.data?.filter(pic => pic.id && !pic.sourceId && pic.reviewStatus !== 2) || []
    if (!sources.length) {
      Modal.confirm({title: '请先上传商品原图', content: gap.sku, okText: '去上传', cancelText: '取消',
        onOk: () => { window.location.href = '/add_picture?spaceId=' + spaceId + '&productId=' + gap.productId }})
      return
    }
    choices.value = sources
    picture.value = sources.find(pic => pic.reviewStatus === 1) || sources[0]
    await nextTick()
    modal.value?.openModal(gap)
  } catch (e) {
    message.error(e instanceof Error ? e.message : '加载原图失败')
  }
}
defineExpose({open})
</script>
