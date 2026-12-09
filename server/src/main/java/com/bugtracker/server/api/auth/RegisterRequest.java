package com.bugtracker.server.api.auth;

public record RegisterRequest(String username, String email, String password) {
}
