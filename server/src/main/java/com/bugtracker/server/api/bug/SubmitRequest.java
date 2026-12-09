package com.bugtracker.server.api.bug;

import java.util.List;

public record SubmitRequest(List<String> urls) {
}
