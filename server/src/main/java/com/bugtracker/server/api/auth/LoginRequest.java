package com.bugtracker.server.api.auth;

public record LoginRequest(String login, String password) {
}
