package com.competitionhub.organizations.dtos.responses;

public record OrganizationLogoResponse(
        String originalFilename, String contentType, long sizeBytes) { }
