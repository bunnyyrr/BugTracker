package com.bugtracker.server.api.release;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public record BugIdsRequest(@NotNull(message = "Укажите список багов") List<@NotNull Long> bugIds) {
}
