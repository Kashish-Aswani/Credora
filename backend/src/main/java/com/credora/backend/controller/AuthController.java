package com.credora.backend.controller;

import com.credora.backend.dto.AuthResponse;
import com.credora.backend.dto.LoginRequest;
import com.credora.backend.dto.RegisterRequest;
import com.credora.backend.entity.User;
import com.credora.backend.service.AuthService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest request) {

        return authService.register(
                request.getName(),
                request.getEmail(),
                request.getPassword(),
                request.getRole(),
                request.getBusinessName(),
                request.getBusinessId()
        );
    }

    @PostMapping("/login")
    public AuthResponse login(
            @RequestBody LoginRequest request) {

        AuthService.LoginResult result =
                authService.login(
                        request.getEmail(),
                        request.getPassword()
                );

        User user = result.getUser();

        return new AuthResponse(
                result.getToken(),
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getBusiness().getId()
        );
    }
}