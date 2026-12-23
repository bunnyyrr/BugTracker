package com.bugtracker.server.service;

import com.bugtracker.server.exception.ValidationException;

import java.util.regex.Pattern;

final class AccountInputValidator {
    private static final String EMAIL_ATOM = "[A-Za-z0-9!#$%&'*+/=?^_\\x60{|}~-]+";
    private static final String DOMAIN_LABEL = "[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?";
    private static final Pattern EMAIL = Pattern.compile(
            EMAIL_ATOM + "(?:\\." + EMAIL_ATOM + ")*@"
                    + DOMAIN_LABEL + "(?:\\." + DOMAIN_LABEL + ")+"
    );

    private AccountInputValidator() {
    }

    static void validateUsername(String username) {
        String name = username.strip();
        if (name.codePointCount(0, name.length()) < 3) {
            throw new ValidationException(
                    "Имя пользователя должно содержать не менее 3 символов", "username");
        }
    }

    static void validateEmail(String email) {
        if (!EMAIL.matcher(email).matches()) {
            throw new ValidationException("Введите корректный email", "email");
        }
    }

    static void validatePassword(String password, String field) {
        if (password.codePointCount(0, password.length()) < 8) {
            throw new ValidationException("Пароль должен содержать не менее 8 символов", field);
        }
    }
}
