package com.example.defectmanagement.issueservice.service;

import com.example.defectmanagement.issueservice.dto.CommentDTO;
import com.example.defectmanagement.issueservice.dto.IssueDTO;
import com.example.defectmanagement.issueservice.model.Issue;

import java.util.List;

public interface IssueService {
    IssueDTO createIssue(IssueDTO issueDTO);
    IssueDTO getIssueById(Long id);
    IssueDTO getIssueByKeyAndProjectId(String key, Long projectId);
    List<IssueDTO> getAllIssues(int page, int size);
    List<IssueDTO> getIssuesByProjectId(Long projectId);
    List<IssueDTO> getIssuesByAssigneeId(Long assigneeId);
    List<IssueDTO> getIssuesByReporterId(Long reporterId);
    IssueDTO updateIssue(Long id, IssueDTO issueDTO);
    void deleteIssue(Long id);
    // Additional methods for comments, attachments, labels, etc.
    CommentDTO addComment(Long issueId, CommentDTO commentDTO);
    List<CommentDTO> getCommentsForIssue(Long issueId);
    // We'll add more methods as needed
}