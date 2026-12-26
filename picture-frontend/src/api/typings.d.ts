declare namespace API {
  type BaseResponseAiTaskVO_ = {
    code?: number
    data?: AiTaskVO
    message?: string
  }

  type BaseResponseListAssetTypeOption_ = {
    code?: number
    data?: AssetTypeOption[]
    message?: string
  }

  type BaseResponseListPictureSpecCheckVO_ = {
    code?: number
    data?: PictureSpecCheckVO[]
    message?: string
  }

  type BaseResponseListPlatformOption_ = {
    code?: number
    data?: PlatformOption[]
    message?: string
  }

  type BaseResponseListPlatformSpecVO_ = {
    code?: number
    data?: PlatformSpecVO[]
    message?: string
  }

  type BaseResponseListProduct_ = {
    code?: number
    data?: Product[]
    message?: string
  }

  type BaseResponseRecordAny_ = {
    code?: number
    data?: Record<string, any>
    message?: string
  }

  type AiRenderCreateRequest = {
    /** 来源原图 id */
    sourcePictureId?: number
    /** 任务类型：REMOVE_BG / WHITE_BG / SCENE / RESIZE */
    type?: string
    /** 目标平台 */
    platform?: string
    /** 场景模板标识 */
    template?: string
    /** 产出的素材类型 */
    assetType?: string
    /** 语言 */
    lang?: string
  }

  type AiTaskVO = {
    id?: number
    spaceId?: number
    productId?: number
    sourcePictureId?: number
    sourcePictureUrl?: string
    type?: string
    typeText?: string
    platform?: string
    template?: string
    assetType?: string
    status?: number
    statusText?: string
    resultPictureId?: number
    resultPictureUrl?: string
    errorMessage?: string
    createTime?: string
    finishTime?: string
  }

  type AssetTypeOption = {
    value?: string
    text?: string
  }

  type PlatformOption = {
    value?: string
    text?: string
  }

  type PlatformSpecVO = {
    platform?: string
    platformName?: string
    mainWidth?: number
    mainHeight?: number
    detailWidth?: number
    detailHeight?: number
    maxSizeMb?: number
    format?: string
    whiteBackgroundRequired?: boolean
    productRatio?: number
    forbidCollage?: boolean
    coverWidth?: number
    coverHeight?: number
    hasCover?: boolean
    titleSafeAreaPercent?: number
    needStrictReview?: boolean
    rule?: string
  }

  type Product = {
    id?: number
    spaceId?: number
    sku?: string
    title?: string
    coverId?: number
    status?: number
    userId?: number
    createTime?: string
    editTime?: string
    updateTime?: string
  }

  type ProductAddRequest = {
    /** 空间 id（雪花 id 建议传字符串，避免精度丢失） */
    spaceId?: number | string | undefined
    sku?: string
    title?: string
    status?: number
  }

  type ProductEditRequest = {
    id?: number
    sku?: string
    title?: string
    coverId?: number
    status?: number
  }

  type ProductQueryRequest = {
    id?: number
    /** 空间 id（雪花 id 建议传字符串，避免精度丢失） */
    spaceId?: number | string | undefined
    sku?: string
    title?: string
    status?: number
    current?: number
    pageSize?: number
  }

  type PictureSpecCheckVO = {
    pictureId?: number
    pictureName?: string
    result?: SpecCheckResultVO
  }

  type SpecCheckResultVO = {
    pass?: boolean
    platform?: string
    reasons?: string[]
    suggestFileName?: string
  }

  type SpecCheckRequest = {
    platform?: string
    assetType?: string
    pictureIdList?: number[]
  }

  type buildFileNameUsingGETParams = {
    sku?: string
    platform?: string
    assetType?: string
    sequence?: number
  }

  type getAiRenderTaskUsingGETParams = {
    taskId?: number
  }

  type retryAiRenderTaskUsingPOSTParams = {
    taskId?: number
  }

  type BaseResponseBoolean_ = {
    code?: number
    data?: boolean
    message?: string
  }

  type BaseResponseCreateOutPaintingTaskResponse_ = {
    code?: number
    data?: CreateOutPaintingTaskResponse
    message?: string
  }

  type BaseResponseGetOutPaintingTaskResponse_ = {
    code?: number
    data?: GetOutPaintingTaskResponse
    message?: string
  }

  type BaseResponseInt_ = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponseListImageSearchResult_ = {
    code?: number
    data?: ImageSearchResult[]
    message?: string
  }

  type BaseResponseListPictureVO_ = {
    code?: number
    data?: PictureVO[]
    message?: string
  }

  type BaseResponseListPictureViewRankVO_ = {
    code?: number
    data?: PictureViewRankVO[]
    message?: string
  }

  type BaseResponseListSpace_ = {
    code?: number
    data?: Space[]
    message?: string
  }

  type BaseResponseListSpaceCategoryAnalyzeResponse_ = {
    code?: number
    data?: SpaceCategoryAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceCoverageAnalyzeResponse_ = {
    code?: number
    data?: SpaceCoverageAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceMissingAnalyzeResponse_ = {
    code?: number
    data?: SpaceMissingAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceLevel_ = {
    code?: number
    data?: SpaceLevel[]
    message?: string
  }

  type BaseResponseListSpaceSizeAnalyzeResponse_ = {
    code?: number
    data?: SpaceSizeAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceTagAnalyzeResponse_ = {
    code?: number
    data?: SpaceTagAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceUserAnalyzeResponse_ = {
    code?: number
    data?: SpaceUserAnalyzeResponse[]
    message?: string
  }

  type BaseResponseListSpaceUserVO_ = {
    code?: number
    data?: SpaceUserVO[]
    message?: string
  }

  type BaseResponseLoginUserVO_ = {
    code?: number
    data?: LoginUserVO
    message?: string
  }

  type BaseResponseLong_ = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponsePagePicture_ = {
    code?: number
    data?: PagePicture_
    message?: string
  }

  type BaseResponsePagePictureVO_ = {
    code?: number
    data?: PagePictureVO_
    message?: string
  }

  type BaseResponsePageSpace_ = {
    code?: number
    data?: PageSpace_
    message?: string
  }

  type BaseResponsePageSpaceVO_ = {
    code?: number
    data?: PageSpaceVO_
    message?: string
  }

  type BaseResponsePageUserVO_ = {
    code?: number
    data?: PageUserVO_
    message?: string
  }

  type BaseResponsePicture_ = {
    code?: number
    data?: Picture
    message?: string
  }

  type BaseResponsePictureTagCategory_ = {
    code?: number
    data?: PictureTagCategory
    message?: string
  }

  type BaseResponsePictureVO_ = {
    code?: number
    data?: PictureVO
    message?: string
  }

  type BaseResponseSpace_ = {
    code?: number
    data?: Space
    message?: string
  }

  type BaseResponseSpaceUsageAnalyzeResponse_ = {
    code?: number
    data?: SpaceUsageAnalyzeResponse
    message?: string
  }

  type BaseResponseSpaceUser_ = {
    code?: number
    data?: SpaceUser
    message?: string
  }

  type BaseResponseSpaceVO_ = {
    code?: number
    data?: SpaceVO
    message?: string
  }

  type BaseResponseString_ = {
    code?: number
    data?: string
    message?: string
  }

  type BaseResponseUser_ = {
    code?: number
    data?: User
    message?: string
  }

  type BaseResponseUserVO_ = {
    code?: number
    data?: UserVO
    message?: string
  }

  type CreateOutPaintingTaskResponse = {
    code?: string
    message?: string
    output?: Output
    requestId?: string
  }

  type CreatePictureOutPaintingTaskRequest = {
    parameters?: Parameters
    pictureId?: number
  }

  type DeleteRequest = {
    id?: number | string
  }

  type GetOutPaintingTaskResponse = {
    output?: Output1
    requestId?: string
  }

  type getPictureByIdUsingGETParams = {
    /** id */
    id?: number
  }

  type getPictureOutPaintingTaskUsingGETParams = {
    /** taskId */
    taskId?: string
  }

  type getPictureVOByIdUsingGETParams = {
    /** id */
    id?: number | string
  }

  type getSpaceByIdUsingGETParams = {
    /** id */
    id?: number
  }

  type getSpaceVOByIdUsingGETParams = {
    /** id */
    id?: number | string
  }

  type getUserByIdUsingGETParams = {
    /** id */
    id?: number
  }

  type getUserVOByIdUsingGETParams = {
    /** id */
    id?: number
  }

  type ImageSearchResult = {
    fromUrl?: string
    thumbUrl?: string
  }

  type LoginUserVO = {
    createTime?: string
    editTime?: string
    id?: number
    updateTime?: string
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type Output = {
    taskId?: string
    taskStatus?: string
  }

  type Output1 = {
    code?: string
    endTime?: string
    message?: string
    outputImageUrl?: string
    scheduledTime?: string
    submitTime?: string
    taskId?: string
    taskMetrics?: TaskMetrics
    taskStatus?: string
  }

  type PagePicture_ = {
    current?: number
    pages?: number
    records?: Picture[]
    size?: number
    total?: number
  }

  type PagePictureVO_ = {
    current?: number
    pages?: number
    records?: PictureVO[]
    size?: number
    total?: number
  }

  type PageSpace_ = {
    current?: number
    pages?: number
    records?: Space[]
    size?: number
    total?: number
  }

  type PageSpaceVO_ = {
    current?: number
    pages?: number
    records?: SpaceVO[]
    size?: number
    total?: number
  }

  type PageUserVO_ = {
    current?: number
    pages?: number
    records?: UserVO[]
    size?: number
    total?: number
  }

  type Parameters = {
    addWatermark?: boolean
    angle?: number
    bestQuality?: boolean
    bottomOffset?: number
    leftOffset?: number
    limitImageSize?: boolean
    outputRatio?: string
    rightOffset?: number
    topOffset?: number
    xScale?: number
    yScale?: number
  }

  type Picture = {
    category?: string
    createTime?: string
    editTime?: string
    id?: number
    introduction?: string
    isDelete?: number
    name?: string
    picColor?: string
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    reviewMessage?: string
    reviewStatus?: number
    reviewTime?: string
    reviewerId?: number
    spaceId?: number
    tags?: string
    thumbnailUrl?: string
    updateTime?: string
    url?: string
    userId?: number
  }

  type PictureEditByBatchRequest = {
    category?: string
    nameRule?: string
    pictureIdList?: number[]
    spaceId?: number
    tags?: string[]
  }

  type PictureEditRequest = {
    category?: string
    id?: number
    introduction?: string
    name?: string
    tags?: string[]
    /** 归属商品 id（SKU） */
    productId?: number
    /** 素材类型 */
    assetType?: string
    /** 目标平台 */
    platform?: string
    /** 语言 */
    lang?: string
  }

  type PictureQueryRequest = {
    originalsOnly?: boolean
    category?: string
    current?: number
    endEditTime?: string
    id?: number
    introduction?: string
    name?: string
    nullSpaceId?: boolean
    pageSize?: number
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    reviewMessage?: string
    reviewStatus?: number
    reviewTime?: string
    reviewerId?: number
    searchText?: string
    sortField?: string
    sortOrder?: string
    /** 空间 id（雪花 id 建议传字符串，避免精度丢失） */
    spaceId?: number | string
    startEditTime?: string
    tags?: string[]
    userId?: number
    /** 归属商品 id（SKU） */
    productId?: number
    /** 素材类型 */
    assetType?: string
    /** 目标平台 */
    platform?: string
    /** 来源原图 id */
    sourceId?: number
  }

  type PictureReviewRequest = {
    id?: number
    reviewMessage?: string
    reviewStatus?: number
  }

  type PictureTagCategory = {
    categoryList?: string[]
    tagList?: string[]
  }

  type PictureUpdateRequest = {
    category?: string
    id?: number
    introduction?: string
    name?: string
    tags?: string[]
  }

  type PictureUploadByBatchRequest = {
    count?: number
    namePrefix?: string
    searchText?: string
  }

  type PictureUploadRequest = {
    /** 图片地址 */
    url?: string
    id?: number
    picName?: string
    spaceId?: number | string | undefined
    /** 归属商品 id（SKU） */
    productId?: number
    /** 素材类型 */
    assetType?: string
    /** 目标平台 */
    platform?: string
    /** 语言 */
    lang?: string
  }

  type PictureVO = {
    reviewStatus?: number
    category?: string
    createTime?: string
    editTime?: string
    id?: number
    introduction?: string
    name?: string
    permissionList?: string[]
    picColor?: string
    picFormat?: string
    picHeight?: number
    picScale?: number
    picSize?: number
    picWidth?: number
    spaceId?: number
    tags?: string[]
    thumbnailUrl?: string
    updateTime?: string
    url?: string
    user?: UserVO
    userId?: number
    /** 浏览量 */
    viewCount?: number
    /** 归属商品 id（SKU） */
    productId?: number
    /** 素材类型 */
    assetType?: string
    /** 目标平台 */
    platform?: string
    /** 来源原图 id */
    sourceId?: number
    /** 语言 */
    lang?: string
  }

  type PictureViewRankVO = {
    /** 图片 id */
    pictureId?: number
    /** 浏览量 */
    viewCount?: number
  }

  type SearchPictureByColorRequest = {
    picColor?: string
    spaceId?: number
  }

  type SearchPictureByPictureRequest = {
    pictureId?: number
  }

  type Space = {
    createTime?: string
    editTime?: string
    id?: number
    isDelete?: number
    maxCount?: number
    maxSize?: number
    spaceLevel?: number
    spaceName?: string
    spaceType?: number
    totalCount?: number
    totalSize?: number
    updateTime?: string
    userId?: number
  }

  type SpaceAddRequest = {
    spaceLevel?: number
    spaceName?: string
    spaceType?: number
  }

  type SpaceCategoryAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceCategoryAnalyzeResponse = {
    category?: string
    count?: number
    totalSize?: number
  }

  type SpaceCoverageAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceCoverageAnalyzeResponse = {
    platform?: string
    platformName?: string
    skuCount?: number
    coveredSkuCount?: number
    missingSkuCount?: number
    coverageRate?: number
  }

  type SpaceMissingAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceMissingAnalyzeResponse = {
    platform?: string
    platformName?: string
    assetType?: string
    assetTypeName?: string
    productId?: number
    sku?: string
    title?: string
  }

  type SpaceEditRequest = {
    id?: number
    spaceName?: string
  }

  type SpaceLevel = {
    maxCount?: number
    maxSize?: number
    text?: string
    value?: number
  }

  type SpaceQueryRequest = {
    current?: number
    id?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    spaceLevel?: number
    spaceName?: string
    spaceType?: number
    userId?: number
  }

  type SpaceRankAnalyzeRequest = {
    topN?: number
  }

  type SpaceSizeAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceSizeAnalyzeResponse = {
    count?: number
    sizeRange?: string
  }

  type SpaceTagAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceTagAnalyzeResponse = {
    count?: number
    tag?: string
  }

  type SpaceUpdateRequest = {
    id?: number
    maxCount?: number
    maxSize?: number
    spaceLevel?: number
    spaceName?: string
  }

  type SpaceUsageAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
  }

  type SpaceUsageAnalyzeResponse = {
    countUsageRatio?: number
    maxCount?: number
    maxSize?: number
    sizeUsageRatio?: number
    usedCount?: number
    usedSize?: number
  }

  type SpaceUser = {
    createTime?: string
    id?: number
    spaceId?: number
    spaceRole?: string
    updateTime?: string
    userId?: number
  }

  type SpaceUserAddRequest = {
    spaceId?: number
    spaceRole?: string
    userId?: number
  }

  type SpaceUserAnalyzeRequest = {
    queryAll?: boolean
    queryPublic?: boolean
    /** 空间 id。雪花 id 是 19 位长整型，超过 JS 安全整数范围，必须用字符串传递 */
    spaceId?: number | string
    timeDimension?: string
    userId?: number
  }

  type SpaceUserAnalyzeResponse = {
    count?: number
    period?: string
  }

  type SpaceUserEditRequest = {
    id?: number
    spaceRole?: string
  }

  type SpaceUserQueryRequest = {
    id?: number
    spaceId?: number
    spaceRole?: string
    userId?: number
  }

  type SpaceUserVO = {
    createTime?: string
    id?: number
    space?: SpaceVO
    spaceId?: number
    spaceRole?: string
    updateTime?: string
    user?: UserVO
    userId?: number
  }

  type SpaceVO = {
    createTime?: string
    editTime?: string
    id?: number
    maxCount?: number
    maxSize?: number
    permissionList?: string[]
    spaceLevel?: number
    spaceName?: string
    spaceType?: number
    totalCount?: number
    totalSize?: number
    updateTime?: string
    user?: UserVO
    userId?: number
  }

  type TaskMetrics = {
    failed?: number
    succeeded?: number
    total?: number
  }

  type testDownloadFileUsingGETParams = {
    /** filepath */
    filepath?: string
  }

  type uploadPictureUsingPOSTParams = {
    fileUrl?: string
    id?: number
    picName?: string
    spaceId?: number
  }

  type User = {
    createTime?: string
    editTime?: string
    id?: number
    isDelete?: number
    updateTime?: string
    userAccount?: string
    userAvatar?: string
    userName?: string
    userPassword?: string
    userProfile?: string
    userRole?: string
    vipCode?: string
    vipExpireTime?: string
    vipNumber?: number
  }

  type UserAddRequest = {
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserLoginRequest = {
    userAccount?: string
    userPassword?: string
  }

  type UserQueryRequest = {
    current?: number
    id?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    userAccount?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserRegisterRequest = {
    checkPassword?: string
    userAccount?: string
    userPassword?: string
  }

  type UserUpdateRequest = {
    id?: number
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
  }

  type UserVO = {
    createTime?: string
    id?: number
    userAccount?: string
    userAvatar?: string
    userName?: string
    userProfile?: string
    userRole?: string
    vipCode?: string
    vipExpireTime?: string
    vipNumber?: number
  }

  type VipExchangeRequest = {
    vipCode?: string
  }
}
