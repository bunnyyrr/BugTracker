package com.bugtracker.server.repository;

import com.bugtracker.server.dto.BugQuery;
import com.bugtracker.server.entity.Bug;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BugRepository extends JpaRepository<Bug, Long> {

    @Query("select b from Bug b where b.id in :ids")
    List<Bug> findByIds(@Param("ids") List<Long> ids);

    @Query("""
            select b from Bug b
            where exists (select a.id from Attachment a where a.id = :attachmentId and a.bug = b)
               or exists (select a.id from Attachment a join a.comment c where a.id = :attachmentId and c.bug = b)
            """)
    Optional<Bug> findByAttachmentId(@Param("attachmentId") Long attachmentId);

    default List<Bug> search(Long projectId, Long userId, BugQuery query) {
        return findMatches(projectId, userId, query, searchText(query), pageRequest(query));
    }

    default Page<Bug> searchPage(Long projectId, Long userId, BugQuery query) {
        String text = searchText(query);
        PageRequest page = pageRequest(query);
        List<Bug> items = findMatches(projectId, userId, query, text, page);
        long total = switch (query.filter()) {
            case ACTUAL -> countSearchActual(projectId, text);
            case MINE -> countSearchMine(projectId, userId, text);
            case CLOSED -> countSearchClosed(projectId, text);
        };
        return new PageImpl<>(items, page, total);
    }

    private List<Bug> findMatches(Long projectId, Long userId, BugQuery query, String text, PageRequest page) {
        return switch (query.filter()) {
            case ACTUAL -> searchActual(projectId, text, page.getPageSize(), page.getOffset());
            case MINE -> searchMine(projectId, userId, text, page.getPageSize(), page.getOffset());
            case CLOSED -> searchClosed(projectId, text, page.getPageSize(), page.getOffset());
        };
    }

    private static String searchText(BugQuery query) {
        return query.text() == null ? "" : query.text().trim();
    }

    private static PageRequest pageRequest(BugQuery query) {
        return PageRequest.of(query.page() - 1, query.pageSize());
    }

    @Query(value = "SELECT b.*" + BugSearchSql.ACTUAL + BugSearchSql.PAGE, nativeQuery = true)
    List<Bug> searchActual(@Param("projectId") Long projectId, @Param("text") String text,
                           @Param("limit") int limit, @Param("offset") long offset);

    @Query(value = "SELECT b.*" + BugSearchSql.MINE + BugSearchSql.PAGE, nativeQuery = true)
    List<Bug> searchMine(@Param("projectId") Long projectId, @Param("userId") Long userId,
                         @Param("text") String text, @Param("limit") int limit, @Param("offset") long offset);

    @Query(value = "SELECT b.*" + BugSearchSql.CLOSED + BugSearchSql.PAGE, nativeQuery = true)
    List<Bug> searchClosed(@Param("projectId") Long projectId, @Param("text") String text,
                           @Param("limit") int limit, @Param("offset") long offset);

    @Query(value = "SELECT count(*)" + BugSearchSql.ACTUAL, nativeQuery = true)
    long countSearchActual(@Param("projectId") Long projectId, @Param("text") String text);

    @Query(value = "SELECT count(*)" + BugSearchSql.MINE, nativeQuery = true)
    long countSearchMine(@Param("projectId") Long projectId, @Param("userId") Long userId,
                         @Param("text") String text);

    @Query(value = "SELECT count(*)" + BugSearchSql.CLOSED, nativeQuery = true)
    long countSearchClosed(@Param("projectId") Long projectId, @Param("text") String text);

    @Query("""
            select b from Bug b
            where b.project.id = :projectId
              and b.release is null
              and b.status <> com.bugtracker.server.entity.enums.BugStatus.CLOSED
            """)
    List<Bug> findWithoutRelease(@Param("projectId") Long projectId);

    @Query("""
            select b from Bug b
            where b.project.id = :projectId
              and b.assignee.id = :userId
              and b.status = com.bugtracker.server.entity.enums.BugStatus.IN_PROGRESS
            """)
    List<Bug> findInProgressByAssignee(@Param("projectId") Long projectId,
                                       @Param("userId") Long userId);

    @Query("""
            select count(b) from Bug b
            where b.project.id = :projectId
              and b.status <> com.bugtracker.server.entity.enums.BugStatus.CLOSED
            """)
    int countActive(@Param("projectId") Long projectId);
}