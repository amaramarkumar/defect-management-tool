package com.example.defectmanagement.projectservice.service;

import com.example.defectmanagement.projectservice.dto.ProjectDTO;
import com.example.defectmanagement.projectservice.dto.ProjectMemberDTO;
import com.example.defectmanagement.projectservice.model.Project;
import com.example.defectmanagement.projectservice.model.ProjectMember;
import com.example.defectmanagement.projectservice.repository.ProjectMemberRepository;
import com.example.defectmanagement.projectservice.repository.ProjectRepository;
import com.example.defectmanagement.projectservice.service.impl.ProjectServiceImpl;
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
class ProjectServiceImplTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private ProjectMemberRepository projectMemberRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private ProjectServiceImpl projectService;

    private Project testProject;
    private ProjectDTO testProjectDTO;
    private ProjectMember testProjectMember;
    private ProjectMemberDTO testProjectMemberDTO;

    @BeforeEach
    void setUp() {
        testProject = new Project();
        testProject.setId(1L);
        testProject.setKey("PROJ");
        testProject.setName("Test Project");
        testProject.setDescription("A test project");
        testProject.setLeadId(1L);

        testProjectDTO = new ProjectDTO();
        testProjectDTO.setId(1L);
        testProjectDTO.setKey("PROJ");
        testProjectDTO.setName("Test Project");
        testProjectDTO.setDescription("A test project");
        testProjectDTO.setLeadId(1L);

        testProjectMember = new ProjectMember();
        testProjectMember.setId(1L);
        testProjectMember.setProjectId(1L);
        testProjectMember.setUserId(2L);
        testProjectMember.setRole("ADMIN");

        testProjectMemberDTO = new ProjectMemberDTO();
        testProjectMemberDTO.setId(1L);
        testProjectMemberDTO.setProjectId(1L);
        testProjectMemberDTO.setUserId(2L);
        testProjectMemberDTO.setRole("ADMIN");
    }

    @Test
    void createProject_ShouldReturnProjectDTO_WhenValidDataProvided() {
        // Arrange
        when(projectRepository.existsByKey("PROJ")).thenReturn(false);
        when(modelMapper.map(testProjectDTO, Project.class)).thenReturn(testProject);
        when(modelMapper.map(testProject, ProjectDTO.class)).thenReturn(testProjectDTO);
        when(projectRepository.save(testProject)).thenReturn(testProject);

        // Act
        ProjectDTO result = projectService.createProject(testProjectDTO);

        // Assert
        assertNotNull(result);
        assertEquals("PROJ", result.getKey());
        assertEquals("Test Project", result.getName());
        verify(projectMemberRepository).save(any(ProjectMember.class));
    }

    @Test
    void createProject_ShouldThrowException_WhenProjectKeyExists() {
        // Arrange
        when(projectRepository.existsByKey("PROJ")).thenReturn(true);

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            projectService.createProject(testProjectDTO);
        });

        assertTrue(exception.getMessage().contains("Project key already exists"));
        verify(projectRepository, never()).save(any());
    }

    @Test
    void getProjectById_ShouldReturnProjectDTO_WhenProjectExists() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(modelMapper.map(testProject, ProjectDTO.class)).thenReturn(testProjectDTO);

        // Act
        ProjectDTO result = projectService.getProjectById(1L);

        // Assert
        assertNotNull(result);
        assertEquals("PROJ", result.getKey());
    }

    @Test
    void getProjectById_ShouldThrowException_WhenProjectNotFound() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            projectService.getProjectById(1L);
        });

        assertTrue(exception.getMessage().contains("Project not found"));
    }

    @Test
    void getAllProjects_ShouldReturnListOfProjectDTOs() {
        // Arrange
        Page<Project> projectPage = new PageImpl<>(Arrays.asList(testProject));
        when(projectRepository.findByDeletedFalse(PageRequest.of(0, 10))).thenReturn(projectPage);
        when(modelMapper.map(testProject, ProjectDTO.class)).thenReturn(testProjectDTO);

        // Act
        List<ProjectDTO> result = projectService.getAllProjects(0, 10);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("PROJ", result.get(0).getKey());
    }

    @Test
    void addMemberToProject_ShouldReturnProjectMemberDTO_WhenValidDataProvided() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(modelMapper.map(testProjectMemberDTO, ProjectMember.class)).thenReturn(testProjectMember);
        when(modelMapper.map(testProjectMember, ProjectMemberDTO.class)).thenReturn(testProjectMemberDTO);
        when(projectMemberRepository.findByProjectIdAndUserId(1L, 2L)).thenReturn(Optional.empty());
        when(projectMemberRepository.save(testProjectMember)).thenReturn(testProjectMember);

        // Act
        ProjectMemberDTO result = projectService.addMemberToProject(1L, testProjectMemberDTO);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getProjectId());
        assertEquals(2L, result.getUserId());
        assertEquals("ADMIN", result.getRole());
    }

    @Test
    void addMemberToProject_ShouldThrowException_WhenUserAlreadyMember() {
        // Arrange
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(projectMemberRepository.findByProjectIdAndUserId(1L, 2L)).thenReturn(Optional.of(testProjectMember));

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            projectService.addMemberToProject(1L, testProjectMemberDTO);
        });

        assertTrue(exception.getMessage().contains("User is already a member of this project"));
        verify(projectMemberRepository, never()).save(any());
    }
}