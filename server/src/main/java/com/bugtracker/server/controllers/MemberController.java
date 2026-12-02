package com.bugtracker.server.controllers;

import com.bugtracker.server.dto.AddMemberRequest;
import com.bugtracker.server.dto.ChangeRoleRequest;
import com.bugtracker.server.dto.MemberResponse;
import com.bugtracker.server.dto.UserResponse;
import com.bugtracker.server.entity.Membership;
import com.bugtracker.server.entity.enums.Role;
import com.bugtracker.server.exception.ValidationException;
import com.bugtracker.server.service.i.IMemberService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}")
@RequiredArgsConstructor
public class MemberController {

    private final IMemberService memberService;

    @GetMapping("/members")
    @Transactional(readOnly = true)
    public List<MemberResponse> list(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId) {
        return memberService.getMembers(actorId, projectId).stream().map(MemberResponse::from).toList();
    }

    @GetMapping("/candidates")
    public UserResponse candidate(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId,
                                  @RequestParam(required = false) String username) {
        if (username == null || username.isBlank()) {
            throw new ValidationException("Введите имя пользователя", "username");
        }
        return UserResponse.of(memberService.findCandidate(actorId, projectId, username));
    }

    @PostMapping("/members")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public MemberResponse add(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId, @Valid @RequestBody AddMemberRequest request) {
        return MemberResponse.from(memberService.addMember(actorId, projectId, request.username(), request.role()));
    }

    @PutMapping("/members/{userId}")
    @Transactional
    public MemberResponse changeRole(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId, @PathVariable Long userId, @Valid @RequestBody ChangeRoleRequest request) {
        return MemberResponse.from(memberService.changeRole(actorId, projectId, userId, request.role()));
    }

    @DeleteMapping("/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal Long actorId, @PathVariable Long projectId, @PathVariable Long userId) {
        memberService.removeMember(actorId, projectId, userId);
    }
}
