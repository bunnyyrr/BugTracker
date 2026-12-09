package com.bugtracker.server.api.member;

import com.bugtracker.server.entity.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AddMemberRequest(@NotBlank(message = "Введите имя пользователя") String username, @NotNull(message = "Выберите роль") Role role) {
}
