package com.bugtracker.server.controllers;

import com.bugtracker.server.api.user.UpdateProfileRequest;
import com.bugtracker.server.dto.UserResponse;
import com.bugtracker.server.service.i.IUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class UserController {

    private final IUserService userService;

    @GetMapping
    public UserResponse me(@AuthenticationPrincipal Long actorId) {
        return UserResponse.withEmail(userService.getProfile(actorId));
    }

    @PutMapping
    public UserResponse update(@AuthenticationPrincipal Long actorId, @RequestBody UpdateProfileRequest request) {
        return UserResponse.withEmail(userService.updateProfile(actorId, request.username(), request.email(), request.newPassword()));
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Long actorId) {
        userService.deleteProfile(actorId);
    }
}
