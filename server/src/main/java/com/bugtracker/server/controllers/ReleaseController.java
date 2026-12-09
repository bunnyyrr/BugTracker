package com.bugtracker.server.controllers;

import com.bugtracker.server.api.release.ReleaseResponses;
import com.bugtracker.server.api.release.BugIdsRequest;
import com.bugtracker.server.dto.BugPage;
import com.bugtracker.server.api.release.ChangeDateRequest;
import com.bugtracker.server.api.release.CreateRequest;
import com.bugtracker.server.exception.ValidationException;
import com.bugtracker.server.service.i.IReleaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReleaseController {

    private final IReleaseService releaseService;

    @GetMapping("/projects/{projectId}/releases")
    @Transactional(readOnly = true)
    public List<ReleaseResponses.Summary> list(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId) {
        return releaseService.getReleases(actorId, projectId).stream().map(ReleaseResponses.Summary::from).toList();
    }

    @GetMapping("/releases/{releaseId}")
    @Transactional(readOnly = true)
    public ReleaseResponses.Details get(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId) {
        return ReleaseResponses.Details.from(releaseService.getRelease(actorId, releaseId));
    }

    @PostMapping("/projects/{projectId}/releases")
    @ResponseStatus(HttpStatus.CREATED)
    public ReleaseResponses.Item create(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId,
                                        @RequestBody CreateRequest request) {
        return ReleaseResponses.Item.from(releaseService.createRelease(actorId, projectId, request.name(),
                parsePlannedDate(request.plannedDate())));
    }

    @PutMapping("/releases/{releaseId}/planned-date")
    public ReleaseResponses.Item changeDate(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId,
                                            @RequestBody ChangeDateRequest request) {
        return ReleaseResponses.Item.from(releaseService.changeDate(actorId, releaseId,
                parsePlannedDate(request.plannedDate())));
    }

    @GetMapping("/releases/{releaseId}/available-bugs")
    @Transactional(readOnly = true)
    public List<BugPage.Card> availableBugs(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId) {
        return releaseService.getAvailableBugs(actorId, releaseId).stream().map(BugPage.Card::from).toList();
    }

    @PostMapping("/releases/{releaseId}/bugs")
    public ReleaseResponses.Item addBugs(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId,
                                         @Valid @RequestBody BugIdsRequest request) {
        return ReleaseResponses.Item.from(releaseService.addBugs(actorId, releaseId, request.bugIds()));
    }

    @PostMapping("/releases/{releaseId}/bugs/remove")
    public ReleaseResponses.Item removeBugs(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId,
                                            @Valid @RequestBody BugIdsRequest request) {
        return ReleaseResponses.Item.from(releaseService.removeBugs(actorId, releaseId, request.bugIds()));
    }

    @GetMapping("/releases/{releaseId}/publish-preview")
    @Transactional(readOnly = true)
    public ReleaseResponses.Preview preview(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId) {
        return ReleaseResponses.Preview.from(releaseService.getPublishPreview(actorId, releaseId));
    }

    @PostMapping("/releases/{releaseId}/publish")
    public ReleaseResponses.Item publish(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId) {
        return ReleaseResponses.Item.from(releaseService.publish(actorId, releaseId));
    }

    @DeleteMapping("/releases/{releaseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long actorId, @PathVariable Long releaseId) {
        releaseService.deleteRelease(actorId, releaseId);
    }

    private static Instant parsePlannedDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return value.length() == 10
                    ? LocalDate.parse(value).atStartOfDay().toInstant(ZoneOffset.UTC)
                    : Instant.parse(value);
        } catch (DateTimeParseException e) {
            throw new ValidationException("Укажите корректную плановую дату", "plannedDate");
        }
    }
}
