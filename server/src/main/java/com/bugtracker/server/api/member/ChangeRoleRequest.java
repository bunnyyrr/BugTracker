package com.bugtracker.server.api.member;

import com.bugtracker.server.entity.enums.Role;
import jakarta.validation.constraints.NotNull;

public record ChangeRoleRequest(@NotNull(message = "Выберите роль") Role role) {
}
