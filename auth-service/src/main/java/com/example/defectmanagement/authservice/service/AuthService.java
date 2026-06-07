package com.example.defectmanagement.authservice.service;

import com.example.defectmanagement.authservice.dto.AuthRequest;
import com.example.defectmanagement.authservice.dto.AuthResponse;
import com.example.defectmanagement.authservice.model.Role;
import com.example.defectmanagement.authservice.model.User;
import com.example.defectmanagement.authservice.repository.RoleRepository;
import com.example.defectmanagement.authservice.repository.UserRepository;
import com.example.defectmanagement.authservice.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @Transactional
    public AuthResponse login(AuthRequest authRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        authRequest.getUsername(),
                        authRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

        String accessToken = jwtTokenProvider.createToken(username, user.getRoles());
        String refreshToken = jwtTokenProvider.createRefreshToken(username, user.getRoles());

        return new AuthResponse(accessToken, refreshToken);
    }

    @Transactional
    public void register(AuthRequest authRequest) {
        if (userRepository.existsByUsername(authRequest.getUsername())) {
            throw new RuntimeException("Username is already taken!");
        }

        if (userRepository.existsByEmail(authRequest.getUsername())) { // Assuming email is in username field for simplicity
            throw new RuntimeException("Email is already in use!");
        }

        // Create user
        User user = new User();
        user.setUsername(authRequest.getUsername());
        user.setEmail(authRequest.getUsername()); // In a real app, email would be separate
        user.setPassword(passwordEncoder.encode(authRequest.getPassword()));
        user.setFirstName("First"); // Default, should be from registration form
        user.setLastName("Last");   // Default, should be from registration form

        // Assign default role (e.g., USER) - we need to have a default role in the database
        Role userRole = roleRepository.findByName("USER")
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setName("USER");
                    role.setDescription("Default user role");
                    return roleRepository.save(role);
                });

        user.setRoles(new HashSet<>());
        user.getRoles().add(userRole);

        userRepository.save(user);
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (jwtTokenProvider.validateToken(refreshToken)) {
            String username = jwtTokenProvider.getUsername(refreshToken);
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found with username: " + username));

            String newAccessToken = jwtTokenProvider.createToken(username, user.getRoles());
            String newRefreshToken = jwtTokenProvider.createRefreshToken(username, user.getRoles());

            return new AuthResponse(newAccessToken, newRefreshToken);
        } else {
            throw new RuntimeException("Invalid refresh token");
        }
    }
}