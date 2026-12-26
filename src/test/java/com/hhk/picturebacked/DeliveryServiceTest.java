package com.hhk.picturebacked;

import com.hhk.picturebacked.model.entity.Picture;
import com.hhk.picturebacked.service.DeliveryService;
import com.hhk.picturebacked.service.impl.PlatformSpecServiceImpl;
import org.junit.jupiter.api.Test;
import java.io.*;
import java.util.*;
import java.util.zip.*;
import static org.junit.jupiter.api.Assertions.*;

class DeliveryServiceTest {
    @Test void approvedAndCompliantOnly() {
        DeliveryService service = new DeliveryService(null, new PlatformSpecServiceImpl());
        Picture pic = new Picture();
        pic.setAssetType("MAIN");
        pic.setPlatform("AMAZON");
        pic.setPicWidth(2400);
        pic.setPicHeight(2400);
        pic.setPicSize(300000L);
        pic.setPicFormat("JPEG");
        for (int status : new int[]{0, 2, 1}) {
            pic.setReviewStatus(status);
            assertEquals(status == 1, service.canDeliver(pic));
        }
        pic.setPicFormat("webp");
        assertFalse(service.canDeliver(pic));
        pic.setPicFormat("jpg");
        pic.setPicHeight(100);
        assertFalse(service.canDeliver(pic));
        pic.setPicHeight(2400);
        pic.setPicSize(null);
        assertFalse(service.canDeliver(pic));
    }

    @Test void archiveUsesSafeNamesAndKeepsBothFiles() throws IOException {
        DeliveryService service = new DeliveryService(null, new PlatformSpecServiceImpl());
        Picture pic = new Picture();
        pic.setProductId(1L);
        pic.setPlatform("AMAZON");
        pic.setAssetType("MAIN");
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        byte[] content = {1, 2, 3};
        try (ZipOutputStream zip = new ZipOutputStream(bytes)) {
            service.writeArchive(zip, List.of(pic, pic), Map.of(1L, "衬衫/蓝"),
                    ignored -> new ByteArrayInputStream(content));
        }
        try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(bytes.toByteArray()))) {
            for (int i = 1; i <= 2; i++) {
                assertEquals("衬衫_蓝_AMAZON_MAIN_" + i + ".jpg", in.getNextEntry().getName());
                assertArrayEquals(content, in.readAllBytes());
            }
            assertNull(in.getNextEntry());
        }
    }

    @Test void tiktokCoverNeedsPortraitFormat() {
        DeliveryService service = new DeliveryService(null, new PlatformSpecServiceImpl());
        Picture pic = new Picture();
        pic.setAssetType("SCENE");
        pic.setPlatform("TIKTOK");
        pic.setPicWidth(720);
        pic.setPicHeight(1280);
        pic.setPicSize(300000L);
        pic.setPicFormat("jpg");
        pic.setReviewStatus(1);
        assertTrue(service.canDeliver(pic));
        pic.setPicWidth(1280);
        assertFalse(service.canDeliver(pic));
    }
}
