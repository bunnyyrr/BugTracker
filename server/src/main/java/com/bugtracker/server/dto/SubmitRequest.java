package com.bugtracker.server.dto;

import java.util.List;

public record SubmitRequest(List<String> urls) {
}
