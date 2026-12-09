package com.bugtracker.server.repository;

final class BugSearchSql {

    private static final String PROJECT = " FROM bug b WHERE b.project_id = :projectId";
    private static final String TEXT = """
             AND (b.title ILIKE '%' || :text || '%' OR CAST(b.id AS text) = :text)
            """;

    static final String ACTUAL = PROJECT + " AND b.status <> 'CLOSED'" + TEXT;
    static final String MINE = PROJECT + " AND (b.author_id = :userId OR b.assignee_id = :userId)" + TEXT;
    static final String CLOSED = PROJECT + " AND b.status = 'CLOSED'" + TEXT;
    static final String PAGE = " ORDER BY b.created_at DESC, b.id DESC LIMIT :limit OFFSET :offset";

    private BugSearchSql() {
    }
}
