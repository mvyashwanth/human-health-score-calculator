package com.internship.tool.service;

import com.internship.tool.config.JwtUtil;
import com.internship.tool.entity.User;
import com.internship.tool.exception.DuplicateResourceException;
import com.internship.tool.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public Map<String,String> register(String username, String email, String password) {
        if (userRepository.existsByUsername(username))
            throw new DuplicateResourceException("Username already taken");
        if (userRepository.existsByEmail(email))
            throw new DuplicateResourceException("Email already registered");
        User user = User.builder().username(username).email(email)
            .password(passwordEncoder.encode(password)).role("USER").build();
        userRepository.save(user);
        return Map.of("token", jwtUtil.generateToken(username, "USER"),
                      "username", username, "role", "USER");
    }

    public Map<String,String> login(String username, String password) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(username, password));
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return Map.of("token", jwtUtil.generateToken(username, user.getRole()),
                      "username", username, "role", user.getRole());
    }
}
