package com.hhk.picturebacked.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.hhk.picturebacked.model.entity.Picture;
import com.hhk.picturebacked.model.enums.AssetTypeEnum;
import com.hhk.picturebacked.model.enums.PictureReviewStatusEnum;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Locale;
import java.io.IOException;
import java.io.InputStream;
import java.util.zip.ZipOutputStream;
import java.util.zip.ZipEntry;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DeliveryService {
    private final PictureService pictures;
    private final PlatformSpecService specs;

    public List<Picture> eligible(Long spaceId, String platform) {
        QueryWrapper<Picture> query = new QueryWrapper<>();
        query.eq("spaceId", spaceId).eq("reviewStatus", PictureReviewStatusEnum.PASS.getValue())
                .eq(platform != null, "platform", platform)
                .isNotNull("productId").isNotNull("platform").isNotNull("assetType")
                .orderByAsc("id");
        return pictures.list(query).stream().filter(this::canDeliver).collect(Collectors.toList());
    }

    public boolean canDeliver(Picture picture) {
        return Integer.valueOf(PictureReviewStatusEnum.PASS.getValue()).equals(picture.getReviewStatus())
                && AssetTypeEnum.getEnumByValue(picture.getAssetType()) != null
                && Boolean.TRUE.equals(specs.checkPicture(picture, picture.getPlatform(),
                        picture.getAssetType(), null).getPass());
    }

    public interface Source {
        InputStream open(Picture picture) throws IOException;
    }

    public void writeArchive(ZipOutputStream zip, List<Picture> pictures, Map<Long, String> skus,
                             Source source) throws IOException {
        Map<String, Integer> sequences = new HashMap<>();
        for (Picture pic : pictures) {
            String sku = skus.get(pic.getProductId()).replaceAll("[^\\p{L}\\p{N}_-]", "_");
            String group = sku.toUpperCase(Locale.ROOT) + "_" + pic.getPlatform() + "_" + pic.getAssetType();
            int seq = sequences.merge(group, 1, Integer::sum);
            String name = specs.buildFileName(sku, pic.getPlatform(), pic.getAssetType(), seq);
            try (InputStream in = source.open(pic)) {
                zip.putNextEntry(new ZipEntry(name));
                in.transferTo(zip);
                zip.closeEntry();
            }
        }
    }
}
