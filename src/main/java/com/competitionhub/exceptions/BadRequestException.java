package com.competitionhub.exceptions;

import org.springframework.http.HttpStatus;

public class BadRequestException extends DomainException {
    public BadRequestException(ErrorCode errorCode, String message) {
        super(errorCode, HttpStatus.BAD_REQUEST, message);
    }
}
