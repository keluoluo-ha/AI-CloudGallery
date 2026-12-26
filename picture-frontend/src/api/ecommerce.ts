// @ts-ignore
/* eslint-disable */
import request from '@/request'

/**
 * 素材类型列表
 * GET /api/ecommerce/asset_type/list
 */
export async function listAssetTypeUsingGet(options?: { [key: string]: any }) {
  return request<API.BaseResponseListAssetTypeOption_>('/api/ecommerce/asset_type/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/**
 * 目标平台列表
 * GET /api/ecommerce/platform/list
 */
export async function listPlatformUsingGet(options?: { [key: string]: any }) {
  return request<API.BaseResponseListPlatformOption_>('/api/ecommerce/platform/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/**
 * 四平台图片规格列表
 * GET /api/platform/spec/list
 */
export async function listPlatformSpecUsingGet(options?: { [key: string]: any }) {
  return request<API.BaseResponseListPlatformSpecVO_>('/api/platform/spec/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/**
 * 批量校验图片是否符合平台规格
 * POST /api/platform/spec/check
 */
export async function checkPicturesSpecUsingPost(
  body: API.SpecCheckRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListPictureSpecCheckVO_>('/api/platform/spec/check', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 生成合规文件命名
 * GET /api/platform/spec/file_name
 */
export async function buildFileNameUsingGet(
  params: API.buildFileNameUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString_>('/api/platform/spec/file_name', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/**
 * 新增商品（SKU）
 * POST /api/product/add
 */
export async function addProductUsingPost(
  body: API.ProductAddRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseLong_>('/api/product/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 编辑商品
 * POST /api/product/edit
 */
export async function editProductUsingPost(
  body: API.ProductEditRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean_>('/api/product/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 删除商品
 * POST /api/product/delete
 */
export async function deleteProductUsingPost(
  body: API.DeleteRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean_>('/api/product/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 店铺下的商品列表（下拉选择用）
 * POST /api/product/list
 */
export async function listProductUsingPost(
  body: API.ProductQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListProduct_>('/api/product/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 查询某个商品下的全部素材
 * POST /api/product/picture/list
 */
export async function listProductPictureUsingPost(
  body: API.PictureQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListPictureVO_>('/api/product/picture/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 提交 AI 渲染任务
 * POST /api/ai/render/create
 */
export async function createAiRenderTaskUsingPost(
  body: API.AiRenderCreateRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseLong_>('/api/ai/render/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/**
 * 查询 AI 渲染任务状态
 * GET /api/ai/render/get
 */
export async function getAiRenderTaskUsingGet(
  params: API.getAiRenderTaskUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseAiTaskVO_>('/api/ai/render/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/**
 * 重试失败的 AI 渲染任务
 * POST /api/ai/render/retry
 */
export async function retryAiRenderTaskUsingPost(
  params: API.retryAiRenderTaskUsingPOSTParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean_>('/api/ai/render/retry', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/**
 * 场景模板列表
 * GET /api/ai/render/template/list
 */
export async function listAiRenderTemplateUsingGet(options?: { [key: string]: any }) {
  return request<API.BaseResponseRecordAny_>('/api/ai/render/template/list', {
    method: 'GET',
    ...(options || {}),
  })
}
