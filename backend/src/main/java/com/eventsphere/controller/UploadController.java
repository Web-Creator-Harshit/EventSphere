package com.eventsphere.controller;

import com.eventsphere.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

/** Local-disk image upload (logo/banner). Authenticated, images only, 2 MB max. SVG is rejected on purpose (XSS). */
@RestController
public class UploadController {
    private static final Map<String, String> TYPES = Map.of(
            "image/png", "png", "image/jpeg", "jpg", "image/webp", "webp", "image/gif", "gif");

    @Value("${app.upload-dir}")
    private String uploadDir;

    @PostMapping("/api/uploads")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String ext = file.getContentType() == null ? null : TYPES.get(file.getContentType().toLowerCase());
        if (file.isEmpty() || ext == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PNG, JPEG, WEBP or GIF images are allowed");
        }
        Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(dir);
        String name = UUID.randomUUID() + "." + ext;          // server-generated name: no path traversal possible
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dir.resolve(name));
        }
        return Map.of("url", "/uploads/" + name);
    }
}
