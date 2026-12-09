package com.bugtracker.server.controllers;

import com.bugtracker.server.api.bug.BugResponses;
import com.bugtracker.server.api.bug.CommentRequest;
import com.bugtracker.server.api.bug.SubmitRequest;
import com.bugtracker.server.dto.*;
import com.bugtracker.server.entity.enums.Priority;
import com.bugtracker.server.service.i.IBugService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BugController {

    private static final int PAGE_SIZE = 6;

    private final IBugService bugService;

    @GetMapping("/projects/{projectId}/bugs")
    public BugPage list(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId,
                        @RequestParam(defaultValue = "ACTUAL") BugListFilter filter,
                        @RequestParam(required = false) String text,
                        @RequestParam(defaultValue = "1") int page) {
        return bugService.searchBugPage(actorId, projectId, new BugQuery(filter, text, page, PAGE_SIZE));
    }

    @PostMapping(path = "/projects/{projectId}/bugs", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public BugResponses.Summary create(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId,
                                      @RequestParam(required = false) String title,
                                      @RequestParam(required = false) Priority priority,
                                      @RequestParam(required = false) String description,
                                      @RequestParam(required = false) String stepsToReproduce,
                                      @RequestParam(required = false) String expectedResult,
                                      @RequestParam(required = false) String actualResult,
                                      @RequestParam(name = "files[]", required = false) List<MultipartFile> files)
            throws IOException {
        return BugResponses.Summary.from(bugService.createBug(actorId, projectId, title, priority, description,
                stepsToReproduce, expectedResult, actualResult, uploads(files)));
    }

    @GetMapping("/bugs/{bugId}")
    @Transactional(readOnly = true)
    public BugResponses.Details get(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId) {
        return BugResponses.Details.from(bugService.getBug(actorId, bugId), actorId);
    }

    @PostMapping("/bugs/{bugId}/take")
    @Transactional
    public BugResponses.Summary take(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId) {
        return BugResponses.Summary.from(bugService.takeInWork(actorId, bugId));
    }

    @PostMapping("/bugs/{bugId}/abandon")
    @Transactional
    public BugResponses.Summary abandon(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId) {
        return BugResponses.Summary.from(bugService.abandonBug(actorId, bugId));
    }

    @PostMapping("/bugs/{bugId}/submit")
    @Transactional
    public BugResponses.Summary submit(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId,
                                       @RequestBody SubmitRequest request) {
        return BugResponses.Summary.from(bugService.submitForReview(actorId, bugId, request.urls()));
    }

    @PostMapping("/bugs/{bugId}/close")
    @Transactional
    public BugResponses.Summary close(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId,
                                      @RequestBody(required = false) CommentRequest request) {
        return BugResponses.Summary.from(bugService.closeBug(actorId, bugId, comment(request)));
    }

    @PostMapping("/bugs/{bugId}/return")
    @Transactional
    public BugResponses.Summary returnToWork(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId,
                                             @RequestBody(required = false) CommentRequest request) {
        return BugResponses.Summary.from(bugService.returnToWork(actorId, bugId, comment(request)));
    }

    @PostMapping(path = "/bugs/{bugId}/comments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public BugResponses.CommentResponse addComment(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId,
                                                   @RequestParam(required = false) String text,
                                                   @RequestParam(name = "files[]", required = false) List<MultipartFile> files)
            throws IOException {
        return BugResponses.CommentResponse.from(bugService.addComment(actorId, bugId, text, uploads(files)));
    }

    @DeleteMapping("/bugs/{bugId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long actorId, @PathVariable Long bugId) {
        bugService.deleteBug(actorId, bugId);
    }

    @GetMapping("/attachments/{attachmentId}")
    public ResponseEntity<byte[]> download(@AuthenticationPrincipal Long actorId, @PathVariable Long attachmentId) {
        FileDownload file = bugService.getAttachment(actorId, attachmentId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.fileName(), StandardCharsets.UTF_8).build().toString())
                .body(file.content());
    }

    private static String comment(CommentRequest request) {
        return request == null ? null : request.comment();
    }

    private static List<FileUpload> uploads(List<MultipartFile> files) throws IOException {
        if (files == null) {
            return List.of();
        }
        List<FileUpload> uploads = new ArrayList<>(files.size());
        for (MultipartFile file : files) {
            String contentType = file.getContentType() == null
                    ? MediaType.APPLICATION_OCTET_STREAM_VALUE
                    : file.getContentType();
            uploads.add(new FileUpload(file.getOriginalFilename(), contentType, file.getBytes()));
        }
        return uploads;
    }
}
