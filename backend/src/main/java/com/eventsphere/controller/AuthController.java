package com.eventsphere.controller;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    private final AuthService authService;

    @PostMapping("/api/auth/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse signup(@Valid @RequestBody SignupRequest r) {
        return authService.signup(r);
    }

    @PostMapping("/api/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest r) {
        return authService.login(r);
    }

    @GetMapping("/api/org/me")
    public OrgDto me() {
        return authService.me();
    }

    @PutMapping("/api/org/me")
    public OrgDto update(@Valid @RequestBody OrgUpdateRequest r) {
        return authService.update(r);
    }

    public AuthController(AuthService authService) { this.authService = authService; }
}
