package com.example.defectmanagement.userservice.service;

import com.example.defectmanagement.userservice.dto.UserDTO;
import com.example.defectmanagement.userservice.model.User;
import com.example.defectmanagement.userservice.model.UserPreference;
import com.example.defectmanagement.userservice.repository.UserPreferenceRepository;
import com.example.defectmanagement.userservice.repository.UserRepository;
import com.example.defectmanagement.userservice.service.impl.UserServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserPreferenceRepository userPreferenceRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private UserServiceImpl userService;

    private User testUser;
    private UserDTO testUserDTO;
    private UserPreference testPreference;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testuser");
        testUser.setEmail("testuser@example.com");
        testUser.setFirstName("Test");
        testUser.setLastName("User");

        testUserDTO = new UserDTO();
        testUserDTO.setId(1L);
        testUserDTO.setUsername("testuser");
        testUserDTO.setEmail("testuser@example.com");
        testUserDTO.setFirstName("Test");
        testUserDTO.setLastName("User");

        testPreference = new UserPreference();
        testPreference.setUserId(1L);
        testPreference.setTheme("light");
        testPreference.setNotificationSettings("{\"email\": true, \"inApp\": true}");
    }

    @Test
    void createUser_ShouldReturnUserDTO_WhenValidDataProvided() {
        // Arrange
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("testuser@example.com")).thenReturn(false);
        when(modelMapper.map(testUserDTO, User.class)).thenReturn(testUser);
        when(modelMapper.map(testUser, UserDTO.class)).thenReturn(testUserDTO);
        when(userRepository.save(testUser)).thenReturn(testUser);

        // Act
        UserDTO result = userService.createUser(testUserDTO);

        // Assert
        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
        assertEquals("testuser@example.com", result.getEmail());
        verify(userPreferenceRepository).save(any(UserPreference.class));
    }

    @Test
    void createUser_ShouldThrowException_WhenUsernameExists() {
        // Arrange
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            userService.createUser(testUserDTO);
        });

        assertTrue(exception.getMessage().contains("Username is already taken"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void getUserById_ShouldReturnUserDTO_WhenUserExists() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(modelMapper.map(testUser, UserDTO.class)).thenReturn(testUserDTO);

        // Act
        UserDTO result = userService.getUserById(1L);

        // Assert
        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
    }

    @Test
    void getUserById_ShouldThrowException_WhenUserNotFound() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            userService.getUserById(1L);
        });

        assertTrue(exception.getMessage().contains("User not found"));
    }

    @Test
    void getAllUsers_ShouldReturnListOfUserDTOs() {
        // Arrange
        Page<User> userPage = new PageImpl<>(Arrays.asList(testUser));
        when(userRepository.findByDeletedFalse(PageRequest.of(0, 10))).thenReturn(userPage);
        when(modelMapper.map(testUser, UserDTO.class)).thenReturn(testUserDTO);

        // Act
        List<UserDTO> result = userService.getAllUsers(0, 10);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("testuser", result.get(0).getUsername());
    }
}