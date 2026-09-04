package com.competitionhub.exceptions;

import org.springframework.http.HttpStatus;

public class ConflictException extends DomainException {

    public ConflictException(ErrorCode errorCode, String message) {
        super(errorCode, HttpStatus.CONFLICT, message);
    }
}
