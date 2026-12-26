/**
 * 电商素材相关常量
 */

/**
 * 素材类型
 */
export const ASSET_TYPE_ENUM = {
  MAIN: 'MAIN',
  DETAIL: 'DETAIL',
  SCENE: 'SCENE',
  WHITE: 'WHITE',
  DETAIL_LONG: 'DETAIL_LONG',
} as const

/**
 * 素材类型文案
 */
export const ASSET_TYPE_MAP: Record<string, string> = {
  MAIN: '主图',
  DETAIL: '细节图',
  SCENE: '场景图',
  WHITE: '白底图',
  DETAIL_LONG: '详情长图',
}

/**
 * 目标平台
 */
export const PLATFORM_ENUM = {
  AMAZON: 'AMAZON',
  SHOPEE: 'SHOPEE',
  TIKTOK: 'TIKTOK',
  TEMU: 'TEMU',
  COMMON: 'COMMON',
} as const

/**
 * 平台文案
 */
export const PLATFORM_MAP: Record<string, string> = {
  AMAZON: '亚马逊',
  SHOPEE: '虾皮',
  TIKTOK: 'TikTok Shop',
  TEMU: 'Temu',
  COMMON: '通用',
}

/**
 * AI 渲染任务类型
 */
export const AI_TASK_TYPE_ENUM = {
  REMOVE_BG: 'REMOVE_BG',
  WHITE_BG: 'WHITE_BG',
  SCENE: 'SCENE',
} as const

/**
 * AI 渲染任务类型文案
 */
export const AI_TASK_TYPE_MAP: Record<string, string> = {
  REMOVE_BG: '智能抠图',
  WHITE_BG: '白底合规图',
  SCENE: 'AI 场景图',
}

/**
 * AI 任务状态
 */
export const AI_TASK_STATUS_ENUM = {
  QUEUED: 0,
  PROCESSING: 1,
  SUCCESS: 2,
  FAILED: 3,
} as const

/**
 * AI 任务状态文案
 */
export const AI_TASK_STATUS_MAP: Record<number, string> = {
  0: '排队中',
  1: '处理中',
  2: '成功',
  3: '失败',
}

/**
 * 场景模板文案（后端返回的是模板 key，这里做展示映射）
 */
export const SCENE_TEMPLATE_MAP: Record<string, string> = {
  NORDIC: '北欧客厅',
  OUTDOOR: '户外自然',
  CHRISTMAS: '圣诞氛围',
}

/**
 * 素材类型下拉选项
 */
export const ASSET_TYPE_OPTIONS = Object.keys(ASSET_TYPE_MAP).map((key) => ({
  value: key,
  label: ASSET_TYPE_MAP[key],
}))

/**
 * 平台下拉选项
 */
export const PLATFORM_OPTIONS = Object.keys(PLATFORM_MAP).map((key) => ({
  value: key,
  label: PLATFORM_MAP[key],
}))
