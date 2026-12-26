// @ts-ignore
/* eslint-disable */
import request from '@/request'

/**
 * 上报图片浏览量（异步计数，不阻塞前端）
 * 后端：Redis 防刷 -> 发 MQ 消息 -> 消费者 Redis 计数 -> 定时任务批量刷库
 */
export async function reportPictureViewUsingPost(
  pictureId: number | string,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean_>(`/api/picture/view/${pictureId}`, {
    method: 'POST',
    ...(options || {}),
  })
}

/**
 * 周浏览量 TOP10（后端已提供，前端暂未接入）
 */
export async function getWeeklyViewRankUsingGet(options?: { [key: string]: any }) {
  return request<API.BaseResponseListPictureViewRankVO_>('/api/picture/rank/weekly', {
    method: 'GET',
    ...(options || {}),
  })
}
