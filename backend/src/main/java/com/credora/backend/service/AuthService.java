package com.credora.backend.service;

import com.credora.backend.entity.Business;
import com.credora.backend.entity.User;
import com.credora.backend.repository.BusinessRepository;
import com.credora.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            BusinessRepository businessRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public User register(
            String name,
            String email,
            String password,
            String role,
            Long businessId) {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() ->
                        new RuntimeException("Business not found"));

        User user = new User();

        user.setName(name);
        user.setEmail(email);

        // Hash password before saving
        user.setPassword(passwordEncoder.encode(password));

        if (role == null || role.isBlank()) {
            user.setRole("USER");
        } else {
            user.setRole(role);
        }

        user.setBusiness(business);

        return userRepository.save(user);
    }

    public LoginResult login(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                password,
                user.getPassword())) {

            throw new RuntimeException(
                    "Invalid email or password");
        }

        String token = jwtService.generateToken(user);

        return new LoginResult(user, token);
    }

    public static class LoginResult {

        private final User user;
        private final String token;

        public LoginResult(User user, String token) {
            this.user = user;
            this.token = token;
        }

        public User getUser() {
            return user;
        }

        public String getToken() {
            return token;
        }
    }
}