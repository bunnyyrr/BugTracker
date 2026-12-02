package com.bugtracker.server.dto;

public record UpdateProfileRequest(String username, String email, String newPassword) {
}
