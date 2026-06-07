package com.example.defectmanagement.projectservice.service.impl;

import com.example.defectmanagement.projectservice.dto.ProjectDTO;
import com.example.defectmanagement.projectservice.dto.ProjectMemberDTO;
import com.example.defectmanagement.projectservice.model.Project;
import com.example.defectmanagement.projectservice.model.ProjectMember;
import com.example.defectmanagement.projectservice.repository.ProjectMemberRepository;
import com.example.defectmanagement.projectservice.repository.ProjectRepository;
import com.example.defectmanagement.projectservice.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public ProjectDTO createProject(ProjectDTO projectDTO) {
        if (projectRepository.existsByKey(projectDTO.getKey())) {
            throw new RuntimeException("Project key already exists");
        }

        Project project = modelMapper.map(projectDTO, Project.class);
        // Set audit fields (in a real application, we would get the current user from security context)
        project.setCreatedBy("system");
        project = projectRepository.save(project);

        // Automatically add the lead as a project member with ADMIN role
        ProjectMember leadMember = ProjectMember.builder()
                .projectId(project.getId())
                .userId(project.getLeadId())
                .role("ADMIN")
                .createdBy("system")
                .build();
        projectMemberRepository.save(leadMember);

        return modelMapper.map(project, ProjectDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectDTO getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + id));
        return modelMapper.map(project, ProjectDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectDTO getProjectByKey(String key) {
        Project project = projectRepository.findByKey(key)
                .orElseThrow(() -> new RuntimeException("Project not found with key: " + key));
        return modelMapper.map(project, ProjectDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectDTO> getAllProjects(int page, int size) {
        Page<Project> projectPage = projectRepository.findByDeletedFalse(PageRequest.of(page, size));
        return projectPage.getContent().stream()
                .map(project -> modelMapper.map(project, ProjectDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProjectDTO updateProject(Long id, ProjectDTO projectDTO) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + id));

        // Check if key is being changed and already exists
        if (!project.getKey().equals(projectDTO.getKey()) && projectRepository.existsByKey(projectDTO.getKey())) {
            throw new RuntimeException("Project key already exists");
        }

        project.setKey(projectDTO.getKey());
        project.setName(projectDTO.getName());
        project.setDescription(projectDTO.getDescription());
        project.setLeadId(projectDTO.getLeadId());
        // Set audit fields (in a real application, we would get the current user from security context)
        project.setUpdatedBy("system");

        project = projectRepository.save(project);
        return modelMapper.map(project, ProjectDTO.class);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + id));
        project.setDeleted(true);
        project.setUpdatedBy("system");
        projectRepository.save(project);
        // Soft delete project members as well
        List<ProjectMember> members = projectMemberRepository.findByProjectId(id);
        for (ProjectMember member : members) {
            member.setDeleted(true);
            member.setUpdatedBy("system");
        }
        projectMemberRepository.saveAll(members);
    }

    @Override
    @Transactional
    public ProjectMemberDTO addMemberToProject(Long projectId, ProjectMemberDTO memberDTO) {
        // Check if project exists
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + projectId));

        // Check if user exists (we would normally call user-service, but for simplicity we'll just check if user_id > 0)
        // In a real implementation, we would use OpenFeign to call user-service
        if (memberDTO.getUserId() <= 0) {
            throw new RuntimeException("Invalid user ID");
        }

        // Check if user is already a member of the project
        if (projectMemberRepository.findByProjectIdAndUserId(projectId, memberDTO.getUserId()).isPresent()) {
            throw new RuntimeException("User is already a member of this project");
        }

        ProjectMember member = modelMapper.map(memberDTO, ProjectMember.class);
        member.setProjectId(projectId);
        // Set audit fields (in a real application, we would get the current user from security context)
        member.setCreatedBy("system");
        member = projectMemberRepository.save(member);

        return modelMapper.map(member, ProjectMemberDTO.class);
    }

    @Override
    @Transactional
    public ProjectMemberDTO removeMemberFromProject(Long projectId, Long userId) {
        ProjectMember member = projectMemberRepository.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new RuntimeException("User is not a member of this project"));
        member.setDeleted(true);
        member.setUpdatedBy("system");
        projectMemberRepository.save(member);
        return modelMapper.map(member, ProjectMemberDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectMemberDTO> getProjectMembers(Long projectId) {
        List<ProjectMember> members = projectMemberRepository.findByProjectId(projectId);
        return members.stream()
                .map(member -> modelMapper.map(member, ProjectMemberDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectMemberDTO> getUserProjects(Long userId) {
        List<ProjectMember> memberships = projectMemberRepository.findByUserId(userId);
        return memberships.stream()
                .map(membership -> modelMapper.map(membership, ProjectMemberDTO.class))
                .collect(Collectors.toList());
    }
}