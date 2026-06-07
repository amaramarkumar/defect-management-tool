package com.example.defectmanagement.authservice.service;

import com.example.defectmanagement.authservice.dto.AuthRequest;
import com.example.defectmanagement.authservice.dto.AuthResponse;
import com.example.defectmanagement.authservice.model.Role;
import com.example.defectmanagement.authservice.model.User;
import com.example.defectmanagement.authservice.repository.RoleRepository;
import com.example.defectmanagement.authservice.repository.UserRepository;
import com.example.defectmanagement.authservice.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    private AuthRequest authRequest;
    private User testUser;
    private Role testRole;

    @BeforeEach
    void setUp() {
        authRequest = new AuthRequest("testuser", "password");

        testRole = new Role();
        testRole.setId(1L);
        testRole.setName("USER");

        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("testuser@example.com");
        testUser.setPassword("encodedPassword");
        testUser.setRoles(Set.of(testRole));
    }

    @Test
    void login_ShouldReturnAuthResponse_WhenCredentialsAreValid() {
        // Arrange
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("testuser");
        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(jwtTokenProvider.createToken(anyString(), anySet())).thenReturn("accessToken");
        when(jwtTokenProvider.createRefreshToken(anyString(), anySet())).thenReturn("refreshToken");

        // Act
        AuthResponse response = authService.login(authRequest);

        // Assert
        assertNotNull(response);
        assertEquals("accessToken", response.getAccessToken());
        assertEquals("refreshToken", response.getRefreshToken());
        verify(authenticationManager).authenticate(any());
        verify(userRepository).findByUsername("testuser");
    }

    @Test
    void register_ShouldThrowException_WhenUsernameAlreadyExists() {
        // Arrange
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            authService.register(authRequest);
        });

        assertTrue(exception.getMessage().contains("Username is already taken"));
        verify(userRepository).existsByUsername("testuser");
        verify(userRepository, never()).save(any());
    }
}