package com.bugtracker.server.api.user;

public record UpdateProfileRequest(String username, String email, String newPassword) {
}
