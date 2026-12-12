package com.competitionhub.users.controllers;

import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.services.ProfilePhotoService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/me/photo")
@RequiredArgsConstructor
public class ProfilePhotoController {
    private final ProfilePhotoService photos;

    @GetMapping
    public ResponseEntity<InputStreamResource> content(@AuthenticationPrincipal Jwt jwt) {
        var photo = photos.content(UUID.fromString(jwt.getSubject()));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_PNG)
                .contentLength(photo.size()).header("X-Content-Type-Options", "nosniff")
                .body(new InputStreamResource(photo.input()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public UserResponse replace(@AuthenticationPrincipal Jwt jwt, @RequestParam("file") MultipartFile file) {
        return photos.replace(UUID.fromString(jwt.getSubject()), file);
    }

    @DeleteMapping
    public UserResponse remove(@AuthenticationPrincipal Jwt jwt) {
        return photos.remove(UUID.fromString(jwt.getSubject()));
    }
}
