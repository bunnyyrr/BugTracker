package com.bugtracker.server.api.release;

import com.bugtracker.server.dto.BugPage;
import com.bugtracker.server.dto.PublishPreview;
import com.bugtracker.server.dto.ReleaseSummary;
import com.bugtracker.server.entity.Release;
import com.bugtracker.server.entity.enums.ReleaseStatus;
import com.fasterxml.jackson.annotation.JsonUnwrapped;

import java.time.Instant;
import java.util.List;

public final class ReleaseResponses {

    private ReleaseResponses() {
    }

    public record Item(Long id, Long projectId, String name, Instant plannedDate, ReleaseStatus status) {

        public static Item from(Release release) {
            return new Item(release.getId(), release.getProject().getId(), release.getName(),
                    release.getPlannedDate(), release.getStatus());
        }
    }

    public record Summary(@JsonUnwrapped Item release, int bugCount, int closedBugCount) {

        public static Summary from(ReleaseSummary summary) {
            return new Summary(Item.from(summary.release()), summary.bugCount(), summary.closedBugCount());
        }
    }

    public record Details(@JsonUnwrapped Item release, List<BugPage.Card> bugs) {

        public static Details from(Release release) {
            return new Details(Item.from(release), release.getBugs().stream().map(BugPage.Card::from).toList());
        }
    }

    public record Preview(List<BugPage.Card> unclosedBugs, Item nextRelease) {

        public static Preview from(PublishPreview preview) {
            return new Preview(preview.unclosedBugs().stream().map(BugPage.Card::from).toList(),
                    preview.nextRelease() == null ? null : Item.from(preview.nextRelease()));
        }
    }
}
