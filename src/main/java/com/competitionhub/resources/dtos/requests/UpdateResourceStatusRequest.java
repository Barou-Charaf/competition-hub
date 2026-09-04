package com.competitionhub.resources.dtos.requests;

import com.competitionhub.resources.entities.ResourceStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateResourceStatusRequest(@NotNull ResourceStatus status) { }
