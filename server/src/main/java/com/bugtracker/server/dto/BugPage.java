package com.bugtracker.server.dto;

import com.bugtracker.server.entity.Bug;
import com.bugtracker.server.entity.User;
import com.bugtracker.server.entity.enums.BugStatus;
import com.bugtracker.server.entity.enums.Priority;

import java.time.Instant;
import java.util.List;

public record BugPage(List<Card> items, int page, int pageSize, long total) {

    public record Card(Long id, String title, Priority priority, BugStatus status, UserResponse assignee,
                       Instant deadline, Instant createdAt) {

        public static Card from(Bug bug) {
            User assignee = bug.getAssignee();
            UserResponse user = null;
            if (assignee != null) {
                user = assignee.isDeleted()
                        ? new UserResponse(assignee.getId(), "Удалённый пользователь", null)
                        : UserResponse.of(assignee);
            }
            return new Card(bug.getId(), bug.getTitle(), bug.getPriority(), bug.getStatus(),
                    user, bug.getDeadline(), bug.getCreatedAt());
        }
    }
}
