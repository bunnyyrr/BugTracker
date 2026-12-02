package com.bugtracker.server.api.bug;

import com.bugtracker.server.dto.UserResponse;
import com.bugtracker.server.entity.Attachment;
import com.bugtracker.server.entity.Bug;
import com.bugtracker.server.entity.Comment;
import com.bugtracker.server.entity.User;
import com.bugtracker.server.entity.enums.BugStatus;
import com.bugtracker.server.entity.enums.HistoryEvent;
import com.bugtracker.server.entity.enums.LinkType;
import com.bugtracker.server.entity.enums.Priority;
import com.bugtracker.server.entity.enums.Role;
import com.fasterxml.jackson.annotation.JsonUnwrapped;

import java.time.Instant;
import java.util.List;

public final class BugResponses {

    private BugResponses() {}

    private static UserResponse publicUser(User user) {
        if (user == null) {
            return null;
        }
        String username = user.isDeleted() ? "Удалённый пользователь" : user.getUsername();
        return new UserResponse(user.getId(), username, null);
    }

    public record Summary(Long id, Long projectId, String title, Priority priority, BugStatus status,
                          String description, String stepsToReproduce, String expectedResult, String actualResult,
                          Instant createdAt, UserResponse author, UserResponse assignee, ReleaseReference release,
                          Instant deadline) {

        public static Summary from(Bug bug) {
            var release = bug.getRelease();
            return new Summary(bug.getId(), bug.getProject().getId(), bug.getTitle(), bug.getPriority(), bug.getStatus(),
                    bug.getDescription(), bug.getStepsToReproduce(), bug.getExpectedResult(), bug.getActualResult(),
                    bug.getCreatedAt(), publicUser(bug.getAuthor()), publicUser(bug.getAssignee()),
                    release == null ? null : new ReleaseReference(release.getId(), release.getName(), release.getPlannedDate()),
                    bug.getDeadline());
        }
    }

    public record Details(@JsonUnwrapped Summary bug, Role myRole, List<AttachmentResponse> attachments,
                          List<Link> links, List<CommentResponse> comments, List<History> history) {

        public static Details from(Bug bug, Long actorId) {
            Role role = bug.getProject().getMembership(actorId).orElseThrow().getRole();
            return new Details(Summary.from(bug), role,
                    bug.getAttachments().stream().map(AttachmentResponse::from).toList(),
                    bug.getCommitLinks().stream().map(link -> new Link(link.getId(), link.getType(), link.getUrl())).toList(),
                    bug.getComments().stream().map(CommentResponse::from).toList(),
                    bug.getHistory().stream().map(entry -> new History(entry.getId(), entry.getChangedAt(),
                            publicUser(entry.getChangedBy()), entry.getEvent(), entry.getField(),
                            entry.getOldValue(), entry.getNewValue())).toList());
        }
    }

    public record AttachmentResponse(Long id, String fileName, String contentType, Long sizeBytes) {

        static AttachmentResponse from(Attachment attachment) {
            return new AttachmentResponse(attachment.getId(), attachment.getFileName(), attachment.getContentType(),
                    attachment.getSizeBytes());
        }
    }

    public record CommentResponse(Long id, UserResponse author, String text, Instant createdAt,
                                  List<AttachmentResponse> attachments) {

        public static CommentResponse from(Comment comment) {
            return new CommentResponse(comment.getId(), publicUser(comment.getAuthor()), comment.getText(),
                    comment.getCreatedAt(), comment.getAttachments().stream().map(AttachmentResponse::from).toList());
        }
    }

    public record History(Long id, Instant changedAt, UserResponse actor, HistoryEvent event, String field,
                          String oldValue, String newValue) {}

    public record Link(Long id, LinkType type, String url) {}

    public record ReleaseReference(Long id, String name, Instant plannedDate) {}
}
