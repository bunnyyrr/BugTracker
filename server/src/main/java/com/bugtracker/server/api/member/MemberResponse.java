package com.bugtracker.server.api.member;

import com.bugtracker.server.entity.Membership;
import com.bugtracker.server.entity.enums.Role;

public record MemberResponse(Long userId, String username, Role role) {

    public static MemberResponse from(Membership membership) {
        var user = membership.getUser();
        String username = user.isDeleted() ? "Удалённый пользователь" : user.getUsername();
        return new MemberResponse(user.getId(), username, membership.getRole());
    }
}
