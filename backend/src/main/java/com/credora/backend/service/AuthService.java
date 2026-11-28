package com.credora.backend.service;
import org.springframework.transaction.annotation.Transactional;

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


    @Transactional
    public User register(
            String name,
            String email,
            String password,
            String role,
            String businessName,
            Long businessId) {

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }

        String userRole = (role == null || role.isBlank())
                ? "USER"
                : role;

        Business business;

        if ("ADMIN".equalsIgnoreCase(userRole)) {

            if (businessName == null || businessName.isBlank()) {
                throw new RuntimeException("Business name is required");
            }

            business = new Business();
            business.setBusinessName(businessName);
            business.setOwnerName(name);
            business.setEmail(email);

            business = businessRepository.save(business);

        } else {

            business = businessRepository.findById(businessId)
                    .orElseThrow(() ->
                            new RuntimeException("Business not found"));
        }

        User user = new User();

        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(userRole);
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