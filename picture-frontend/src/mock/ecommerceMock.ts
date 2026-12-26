/**
 * 临时 mock 适配器（仅用于本地自检，验证完删除）
 */
const MOCK_SPECS = [
  {
    platform: 'AMAZON',
    platformName: '亚马逊',
    mainWidth: 2000,
    mainHeight: 2000,
    detailWidth: 2000,
    detailHeight: 2000,
    maxSizeMb: 10,
    format: 'JPG',
    whiteBackgroundRequired: true,
    productRatio: 1,
    forbidCollage: true,
    coverWidth: 0,
    coverHeight: 0,
    hasCover: false,
    titleSafeAreaPercent: 0,
    needStrictReview: true,
    rule: '主图必须纯白底 RGB 255,255,255，占据商品图 85%',
  },
  {
    platform: 'SHOPEE',
    platformName: '虾皮',
    mainWidth: 800,
    mainHeight: 800,
    detailWidth: 800,
    detailHeight: 800,
    maxSizeMb: 5,
    format: 'JPG',
    whiteBackgroundRequired: false,
    productRatio: 1,
    forbidCollage: false,
    coverWidth: 0,
    coverHeight: 0,
    hasCover: false,
    titleSafeAreaPercent: 0,
    needStrictReview: false,
    rule: '建议 1:1 白底，细节图可含场景',
  },
  {
    platform: 'TIKTOK',
    platformName: 'TikTok Shop',
    mainWidth: 1080,
    mainHeight: 1080,
    detailWidth: 1080,
    detailHeight: 1080,
    maxSizeMb: 10,
    format: 'JPG/PNG',
    whiteBackgroundRequired: false,
    productRatio: 1,
    forbidCollage: false,
    coverWidth: 720,
    coverHeight: 1280,
    hasCover: true,
    titleSafeAreaPercent: 12,
    needStrictReview: false,
    rule: '需提供 720x1280 竖版封面，顶部 12% 为标题安全区',
  },
  {
    platform: 'TEMU',
    platformName: 'Temu',
    mainWidth: 800,
    mainHeight: 800,
    detailWidth: 800,
    detailHeight: 800,
    maxSizeMb: 5,
    format: 'JPG',
    whiteBackgroundRequired: true,
    productRatio: 1,
    forbidCollage: true,
    coverWidth: 0,
    coverHeight: 0,
    hasCover: false,
    titleSafeAreaPercent: 0,
    needStrictReview: true,
    rule: '严格纯白底，禁止拼图，主体占比 80%',
  },
]

const MOCK_PRODUCTS = [
  { id: 101, spaceId: 123, sku: 'SKU-A001', title: '白色T恤 M码', status: 1 },
  { id: 102, spaceId: 123, sku: 'SKU-A002', title: '黑色卫衣 L码', status: 1 },
  { id: 103, spaceId: 123, sku: 'SKU-A003', title: '牛仔裤 32码', status: 0 },
]

const MOCK_PICS: Record<string, any[]> = {
  '101': [
    {
      id: 1,
      name: '亚马逊主图',
      url: 'https://picsum.photos/seed/a1/300/300',
      productId: 101,
      platform: 'AMAZON',
      assetType: 'MAIN',
    },
  ],
  '102': [
    {
      id: 2,
      name: 'TikTok主图',
      url: 'https://picsum.photos/seed/a2/300/300',
      productId: 102,
      platform: 'TIKTOK',
      assetType: 'MAIN',
    },
  ],
  '103': [],
}

/**
 * mock adapter
 */
export const mockAdapter = (config: any) => {
  const url: string = config.url ?? ''
  let data: any = null

  if (url.indexOf('/api/platform/spec/list') >= 0) {
    data = { code: 0, data: MOCK_SPECS, message: 'ok' }
  } else if (url.indexOf('/api/product/list') >= 0) {
    data = { code: 0, data: MOCK_PRODUCTS, message: 'ok' }
  } else if (url.indexOf('/api/product/picture/list') >= 0) {
    let pid: any = null
    try {
      pid = typeof config.data === 'string' ? JSON.parse(config.data).productId : config.data?.productId
    } catch (e) {
      pid = null
    }
    data = { code: 0, data: (pid && MOCK_PICS[String(pid)]) || [], message: 'ok' }
  } else if (url.indexOf('/api/space/analyze/coverage') >= 0) {
    data = {
      code: 0,
      data: [
        { platform: 'AMAZON', platformName: '亚马逊', skuCount: 3, coveredSkuCount: 2, missingSkuCount: 1, coverageRate: 66.67 },
        { platform: 'SHOPEE', platformName: '虾皮', skuCount: 3, coveredSkuCount: 1, missingSkuCount: 2, coverageRate: 33.33 },
        { platform: 'TIKTOK', platformName: 'TikTok Shop', skuCount: 3, coveredSkuCount: 2, missingSkuCount: 1, coverageRate: 66.67 },
        { platform: 'TEMU', platformName: 'Temu', skuCount: 3, coveredSkuCount: 0, missingSkuCount: 3, coverageRate: 0 },
      ],
      message: 'ok',
    }
  } else if (url.indexOf('/api/space/analyze/missing') >= 0) {
    data = {
      code: 0,
      data: [
        { platform: 'AMAZON', platformName: '亚马逊', assetType: 'MAIN', assetTypeName: '主图', productId: 103, sku: 'SKU-A003', title: '牛仔裤 32码' },
        { platform: 'SHOPEE', platformName: '虾皮', assetType: 'MAIN', assetTypeName: '主图', productId: 101, sku: 'SKU-A001', title: '白色T恤 M码' },
        { platform: 'SHOPEE', platformName: '虾皮', assetType: 'MAIN', assetTypeName: '主图', productId: 103, sku: 'SKU-A003', title: '牛仔裤 32码' },
        { platform: 'TIKTOK', platformName: 'TikTok Shop', assetType: 'SCENE', assetTypeName: '场景图', productId: 101, sku: 'SKU-A001', title: '白色T恤 M码' },
        { platform: 'TEMU', platformName: 'Temu', assetType: 'MAIN', assetTypeName: '主图', productId: 101, sku: 'SKU-A001', title: '白色T恤 M码' },
        { platform: 'TEMU', platformName: 'Temu', assetType: 'MAIN', assetTypeName: '主图', productId: 102, sku: 'SKU-A002', title: '黑色卫衣 L码' },
        { platform: 'TEMU', platformName: 'Temu', assetType: 'MAIN', assetTypeName: '主图', productId: 103, sku: 'SKU-A003', title: '牛仔裤 32码' },
      ],
      message: 'ok',
    }
  } else if (url.indexOf('/api/picture/list/page') >= 0) {
    // 首页 / 空间页的素材列表
    const all: any[] = []
    Object.keys(MOCK_PICS).forEach((pid) => {
      MOCK_PICS[pid].forEach((p) => all.push(p))
    })
    all.push(
      {
        id: 900,
        name: '白色T恤_亚马逊主图_01',
        url: 'https://picsum.photos/seed/m1/400/400',
        productId: 101,
        platform: 'AMAZON',
        assetType: 'MAIN',
        category: '服饰',
        tags: ['新品', '夏季'],
        spaceId: 123,
        viewCount: 128,
      },
      {
        id: 901,
        name: '黑色卫衣_TikTok封面_01',
        url: 'https://picsum.photos/seed/m2/400/400',
        productId: 102,
        platform: 'TIKTOK',
        assetType: 'MAIN',
        category: '服饰',
        tags: ['秋冬'],
        spaceId: 123,
        viewCount: 86,
      },
      {
        id: 902,
        name: '牛仔裤_场景图_AI生成',
        url: 'https://picsum.photos/seed/m3/400/400',
        productId: 103,
        platform: 'TEMU',
        assetType: 'SCENE',
        category: '服饰',
        tags: ['AI生成'],
        sourceId: 800,
        spaceId: 123,
        viewCount: 42,
      },
    )
    data = {
      code: 0,
      data: { current: 1, pages: 1, size: 12, total: all.length, records: all },
      message: 'ok',
    }
  } else if (url.indexOf('/api/picture/tag_category') >= 0) {
    data = { code: 0, data: { categoryList: ['服饰', '3C', '家居'], tagList: ['新品', '夏季', '秋冬'] }, message: 'ok' }
  } else if (url.indexOf('/api/ai/render/create') >= 0) {    data = { code: 0, data: 9001, message: 'ok' }
  } else if (url.indexOf('/api/ai/render/get') >= 0) {
    data = {
      code: 0,
      data: {
        id: 9001,
        status: 2,
        statusText: '成功',
        resultPictureId: 555,
        resultPictureUrl: 'https://picsum.photos/seed/ai1/400/400',
        assetType: 'WHITE',
        platform: 'AMAZON',
      },
      message: 'ok',
    }
  } else if (url.indexOf('/api/user/get/login') >= 0) {
    data = { code: 0, data: { id: 1, userName: '自检用户', userRole: 'admin' }, message: 'ok' }
  }

  if (!data) {
    return Promise.reject(new Error('MOCK: 未拦截的接口 ' + url))
  }

  const response = {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }
  return Promise.resolve(response)
}
