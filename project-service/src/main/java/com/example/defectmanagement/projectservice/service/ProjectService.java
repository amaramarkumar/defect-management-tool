package com.example.defectmanagement.projectservice.service;

import com.example.defectmanagement.projectservice.dto.ProjectDTO;
import com.example.defectmanagement.projectservice.dto.ProjectMemberDTO;
import com.example.defectmanagement.projectservice.model.Project;

import java.util.List;

public interface ProjectService {
    ProjectDTO createProject(ProjectDTO projectDTO);
    ProjectDTO getProjectById(Long id);
    ProjectDTO getProjectByKey(String key);
    List<ProjectDTO> getAllProjects(int page, int size);
    ProjectDTO updateProject(Long id, ProjectDTO projectDTO);
    void deleteProject(Long id);
    // Project members
    ProjectMemberDTO addMemberToProject(Long projectId, ProjectMemberDTO memberDTO);
    ProjectMemberDTO removeMemberFromProject(Long projectId, Long userId);
    List<ProjectMemberDTO> getProjectMembers(Long projectId);
    List<ProjectMemberDTO> getUserProjects(Long userId);
}