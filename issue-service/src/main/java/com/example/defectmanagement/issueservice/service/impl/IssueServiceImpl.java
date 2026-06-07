package com.example.defectmanagement.issueservice.service.impl;

import com.example.defectmanagement.issueservice.dto.CommentDTO;
import com.example.defectmanagement.issueservice.dto.IssueDTO;
import com.example.defectmanagement.issueservice.model.*;
import com.example.defectmanagement.issueservice.repository.*;
import com.example.defectmanagement.issueservice.service.IssueService;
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
public class IssueServiceImpl implements IssueService {

    private final IssueRepository issueRepository;
    private final IssueTypeRepository issueTypeRepository;
    private final IssueCommentRepository issueCommentRepository;
    private final IssueAttachmentRepository issueAttachmentRepository;
    private final LabelRepository labelRepository;
    private final WorkflowRepository workflowRepository;
    private final WorkflowTransitionRepository workflowTransitionRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public IssueDTO createIssue(IssueDTO issueDTO) {
        // Validate that the issue type exists
        IssueType issueType = issueTypeRepository.findById(issueDTO.getIssueTypeId())
                .orElseThrow(() -> new RuntimeException("Issue type not found with id: " + issueDTO.getIssueTypeId()));

        // Validate that the assignee exists (in a real implementation, we'd call user-service)
        // For now, we'll just check if the ID is positive
        if (issueDTO.getAssigneeId() != null && issueDTO.getAssigneeId() <= 0) {
            throw new RuntimeException("Invalid assignee ID");
        }
        if (issueDTO.getReporterId() <= 0) {
            throw new RuntimeException("Invalid reporter ID");
        }

        // Generate issue key (in a real implementation, this would be more sophisticated)
        String key = generateIssueKey(issueDTO.getProjectId());

        Issue issue = modelMapper.map(issueDTO, Issue.class);
        issue.setKey(key);
        // Set audit fields (in a real application, we would get the current user from security context)
        issue.setCreatedBy("system");
        issue = issueRepository.save(issue);

        // Handle labels if provided
        if (issueDTO.getLabelIds() != null && !issueDTO.getLabelIds().isEmpty()) {
            for (Long labelId : issueDTO.getLabelIds()) {
                Label label = labelRepository.findById(labelId)
                        .orElseThrow(() -> new RuntimeException("Label not found with id: " + labelId));
                IssueLabel issueLabel = IssueLabel.builder()
                        .issueId(issue.getId())
                        .labelId(labelId)
                        .build();
                // We don't have a repository for IssueLabel, so we'd need to create one or use native query
                // For simplicity, we'll skip saving the relationship in this example
                // In a real implementation, we would save it
            }
        }

        return modelMapper.map(issue, IssueDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public IssueDTO getIssueById(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + id));
        return modelMapper.map(issue, IssueDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public IssueDTO getIssueByKeyAndProjectId(String key, Long projectId) {
        Issue issue = issueRepository.findByKeyAndProjectId(key, projectId)
                .orElseThrow(() -> new RuntimeException("Issue not found with key: " + key + " and projectId: " + projectId));
        return modelMapper.map(issue, IssueDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<IssueDTO> getAllIssues(int page, int size) {
        Page<Issue> issuePage = issueRepository.findByDeletedFalse(PageRequest.of(page, size));
        return issuePage.getContent().stream()
                .map(issue -> modelMapper.map(issue, IssueDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<IssueDTO> getIssuesByProjectId(Long projectId) {
        List<Issue> issues = issueRepository.findByProjectId(projectId);
        return issues.stream()
                .map(issue -> modelMapper.map(issue, IssueDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<IssueDTO> getIssuesByAssigneeId(Long assigneeId) {
        List<Issue> issues = issueRepository.findByAssigneeId(assigneeId);
        return issues.stream()
                .map(issue -> modelMapper.map(issue, IssueDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<IssueDTO> getIssuesByReporterId(Long reporterId) {
        List<Issue> issues = issueRepository.findByReporterId(reporterId);
        return issues.stream()
                .map(issue -> modelMapper.map(issue, IssueDTO.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public IssueDTO updateIssue(Long id, IssueDTO issueDTO) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + id));

        // Validate that the issue type exists if it's being changed
        if (issueDTO.getIssueTypeId() != null && !issueDTO.getIssueTypeId().equals(issue.getIssueType().getId())) {
            IssueType issueType = issueTypeRepository.findById(issueDTO.getIssueTypeId())
                    .orElseThrow(() -> new RuntimeException("Issue type not found with id: " + issueDTO.getIssueTypeId()));
            issue.setIssueType(issueType);
        }

        // Validate assignee and reporter if they're being changed
        if (issueDTO.getAssigneeId() != null && issueDTO.getAssigneeId() <= 0) {
            throw new RuntimeException("Invalid assignee ID");
        }
        if (issueDTO.getReporterId() != null && issueDTO.getReporterId() <= 0) {
            throw new RuntimeException("Invalid reporter ID");
        }

        issue.setKey(issueDTO.getKey());
        issue.setProjectId(issueDTO.getProjectId());
        issue.setSummary(issueDTO.getSummary());
        issue.setDescription(issueDTO.getDescription());
        if (issueDTO.getAssigneeId() != null) {
            issue.setAssigneeId(issueDTO.getAssigneeId());
        }
        if (issueDTO.getReporterId() != null) {
            issue.setReporterId(issueDTO.getReporterId());
        }
        issue.setPriority(issueDTO.getPriority());
        issue.setStatus(issueDTO.getStatus());
        // Set audit fields (in a real application, we would get the current user from security context)
        issue.setUpdatedBy("system");

        issue = issueRepository.save(issue);
        return modelMapper.map(issue, IssueDTO.class);
    }

    @Override
    @Transactional
    public void deleteIssue(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + id));
        issue.setDeleted(true);
        issue.setUpdatedBy("system");
        issueRepository.save(issue);
        // Note: In a real implementation, we would also soft-delete related entities
        // like comments, attachments, etc. For simplicity, we're just deleting the issue.
    }

    // Comment methods (simplified)
    @Override
    @Transactional
    public CommentDTO addComment(Long issueId, CommentDTO commentDTO) {
        // Validate that the issue exists
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found with id: " + issueId));

        // Validate that the author exists (in a real implementation, we'd call user-service)
        if (commentDTO.getAuthorId() <= 0) {
            throw new RuntimeException("Invalid author ID");
        }

        IssueComment comment = modelMapper.map(commentDTO, IssueComment.class);
        comment.setIssueId(issueId);
        // Set audit fields (in a real application, we would get the current user from security context)
        comment.setCreatedBy("system");
        comment = issueCommentRepository.save(comment);

        return modelMapper.map(comment, CommentDTO.class);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentDTO> getCommentsForIssue(Long issueId) {
        List<IssueComment> comments = issueCommentRepository.findByIssueId(issueId);
        return comments.stream()
                .map(comment -> modelMapper.map(comment, CommentDTO.class))
                .collect(Collectors.toList());
    }

    // Helper method to generate issue key
    private String generateIssueKey(Long projectId) {
        // In a real implementation, we would:
        // 1. Get the project key from project-service
        // 2. Get the next sequence number for the project
        // 3. Combine them as PROJECT-KEY-SEQUENCE

        // For simplicity, we'll just return a placeholder
        return "PROJ-" + System.currentTimeMillis();
    }
}