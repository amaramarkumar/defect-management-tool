package com.example.defectmanagement.issueservice.controller;

import com.example.defectmanagement.issueservice.dto.CommentDTO;
import com.example.defectmanagement.issueservice.dto.IssueDTO;
import com.example.defectmanagement.issueservice.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;

    @PostMapping
    public ResponseEntity<IssueDTO> createIssue(@Valid @RequestBody IssueDTO issueDTO) {
        IssueDTO createdIssue = issueService.createIssue(issueDTO);
        return new ResponseEntity<>(createdIssue, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<IssueDTO> getIssueById(@PathVariable Long id) {
        IssueDTO issue = issueService.getIssueById(id);
        return ResponseEntity.ok(issue);
    }

    @GetMapping("/{key}/project/{projectId}")
    public ResponseEntity<IssueDTO> getIssueByKeyAndProjectId(@PathVariable String key, @PathVariable Long projectId) {
        IssueDTO issue = issueService.getIssueByKeyAndProjectId(key, projectId);
        return ResponseEntity.ok(issue);
    }

    @GetMapping
    public ResponseEntity<List<IssueDTO>> getAllIssues(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<IssueDTO> issues = issueService.getAllIssues(page, size);
        return ResponseEntity.ok(issues);
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<IssueDTO>> getIssuesByProjectId(@PathVariable Long projectId) {
        List<IssueDTO> issues = issueService.getIssuesByProjectId(projectId);
        return ResponseEntity.ok(issues);
    }

    @GetMapping("/assignee/{assigneeId}")
    public ResponseEntity<List<IssueDTO>> getIssuesByAssigneeId(@PathVariable Long assigneeId) {
        List<IssueDTO> issues = issueService.getIssuesByAssigneeId(assigneeId);
        return ResponseEntity.ok(issues);
    }

    @GetMapping("/reporter/{reporterId}")
    public ResponseEntity<List<IssueDTO>> getIssuesByReporterId(@PathVariable Long reporterId) {
        List<IssueDTO> issues = issueService.getIssuesByReporterId(reporterId);
        return ResponseEntity.ok(issues);
    }

    @PutMapping("/{id}")
    public ResponseEntity<IssueDTO> updateIssue(@PathVariable Long id, @Valid @RequestBody IssueDTO issueDTO) {
        IssueDTO updatedIssue = issueService.updateIssue(id, issueDTO);
        return ResponseEntity.ok(updatedIssue);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }

    // Comment endpoints
    @PostMapping("/{issueId}/comments")
    public ResponseEntity<CommentDTO> addComment(@PathVariable Long issueId, @Valid @RequestBody CommentDTO commentDTO) {
        CommentDTO comment = issueService.addComment(issueId, commentDTO);
        return new ResponseEntity<>(comment, HttpStatus.CREATED);
    }

    @GetMapping("/{issueId}/comments")
    public ResponseEntity<List<CommentDTO>> getCommentsForIssue(@PathVariable Long issueId) {
        List<CommentDTO> comments = issueService.getCommentsForIssue(issueId);
        return ResponseEntity.ok(comments);
    }
}