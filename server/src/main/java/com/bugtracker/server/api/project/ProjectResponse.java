package com.bugtracker.server.api.project;

import com.bugtracker.server.entity.enums.Role;

public record ProjectResponse(Long id, String name, String description, Role myRole) {
}
