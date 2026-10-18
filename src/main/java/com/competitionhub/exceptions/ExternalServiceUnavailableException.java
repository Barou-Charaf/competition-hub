package com.competitionhub.exceptions;

import org.springframework.http.HttpStatus;

public class ExternalServiceUnavailableException extends DomainException {

    public ExternalServiceUnavailableException(String message) {
        super(ErrorCode.EXTERNAL_SERVICE_UNAVAILABLE, HttpStatus.SERVICE_UNAVAILABLE, message);
    }
}
