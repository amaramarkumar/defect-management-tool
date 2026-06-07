package com.example.defectmanagement.projectservice.controller;

import com.example.defectmanagement.projectservice.dto.ProjectDTO;
import com.example.defectmanagement.projectservice.dto.ProjectMemberDTO;
import com.example.defectmanagement.projectservice.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ResponseEntity<ProjectDTO> createProject(@Valid @RequestBody ProjectDTO projectDTO) {
        ProjectDTO createdProject = projectService.createProject(projectDTO);
        return new ResponseEntity<>(createdProject, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDTO> getProjectById(@PathVariable Long id) {
        ProjectDTO project = projectService.getProjectById(id);
        return ResponseEntity.ok(project);
    }

    @GetMapping("/key/{key}")
    public ResponseEntity<ProjectDTO> getProjectByKey(@PathVariable String key) {
        ProjectDTO project = projectService.getProjectByKey(key);
        return ResponseEntity.ok(project);
    }

    @GetMapping
    public ResponseEntity<List<ProjectDTO>> getAllProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<ProjectDTO> projects = projectService.getAllProjects(page, size);
        return ResponseEntity.ok(projects);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDTO> updateProject(@PathVariable Long id, @Valid @RequestBody ProjectDTO projectDTO) {
        ProjectDTO updatedProject = projectService.updateProject(id, projectDTO);
        return ResponseEntity.ok(updatedProject);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    // Project members endpoints
    @PostMapping("/{projectId}/members")
    public ResponseEntity<ProjectMemberDTO> addMemberToProject(
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectMemberDTO memberDTO) {
        ProjectMemberDTO addedMember = projectService.addMemberToProject(projectId, memberDTO);
        return new ResponseEntity<>(addedMember, HttpStatus.CREATED);
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    public ResponseEntity<Void> removeMemberFromProject(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        projectService.removeMemberFromProject(projectId, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{projectId}/members")
    public ResponseEntity<List<ProjectMemberDTO>> getProjectMembers(@PathVariable Long projectId) {
        List<ProjectMemberDTO> members = projectService.getProjectMembers(projectId);
        return ResponseEntity.ok(members);
    }

    @GetMapping("/user/{userId}/projects")
    public ResponseEntity<List<ProjectMemberDTO>> getUserProjects(@PathVariable Long userId) {
        List<ProjectMemberDTO> projects = projectService.getUserProjects(userId);
        return ResponseEntity.ok(projects);
    }
}