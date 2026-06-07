package com.example.defectmanagement.issueservice.service;

import com.example.defectmanagement.issueservice.dto.CommentDTO;
import com.example.defectmanagement.issueservice.dto.IssueDTO;
import com.example.defectmanagement.issueservice.model.*;
import com.example.defectmanagement.issueservice.repository.*;
import com.example.defectmanagement.issueservice.service.impl.IssueServiceImpl;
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

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IssueServiceImplTest {

    @Mock
    private IssueRepository issueRepository;

    @Mock
    private IssueTypeRepository issueTypeRepository;

    @Mock
    private IssueCommentRepository issueCommentRepository;

    @Mock
    private IssueAttachmentRepository issueAttachmentRepository;

    @Mock
    private LabelRepository labelRepository;

    @Mock
    private WorkflowRepository workflowRepository;

    @Mock
    private WorkflowTransitionRepository workflowTransitionRepository;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private IssueServiceImpl issueService;

    private Issue testIssue;
    private IssueDTO testIssueDTO;
    private IssueType testIssueType;
    private IssueComment testComment;
    private CommentDTO testCommentDTO;

    @BeforeEach
    void setUp() {
        testIssueType = new IssueType();
        testIssueType.setId(1L);
        testIssueType.setName("BUG");

        testIssue = new Issue();
        testIssue.setId(1L);
        testIssue.setKey("PROJ-1");
        testIssue.setProjectId(1L);
        testIssue.setSummary("Test issue");
        testIssue.setDescription("A test issue");
        testIssue.setIssueType(testIssueType);
        testIssue.setAssigneeId(1L);
        testIssue.setReporterId(1L);
        testIssue.setPriority("MEDIUM");
        testIssue.setStatus("OPEN");

        testIssueDTO = new IssueDTO();
        testIssueDTO.setId(1L);
        testIssueDTO.setKey("PROJ-1");
        testIssueDTO.setProjectId(1L);
        testIssueDTO.setSummary("Test issue");
        testIssueDTO.setDescription("A test issue");
        testIssueDTO.setIssueTypeId(1L);
        testIssueDTO.setIssueTypeName("BUG");
        testIssueDTO.setAssigneeId(1L);
        testIssueDTO.setAssigneeName("Test User");
        testIssueDTO.setReporterId(1L);
        testIssueDTO.setReporterName("Test User");
        testIssueDTO.setPriority("MEDIUM");
        testIssueDTO.setStatus("OPEN");

        testComment = new IssueComment();
        testComment.setId(1L);
        testComment.setIssueId(1L);
        testComment.setAuthorId(1L);
        testComment.setBody("Test comment");

        testCommentDTO = new CommentDTO();
        testCommentDTO.setId(1L);
        testCommentDTO.setIssueId(1L);
        testCommentDTO.setAuthorId(1L);
        testCommentDTO.setAuthorName("Test User");
        testCommentDTO.setBody("Test comment");
    }

    @Test
    void createIssue_ShouldReturnIssueDTO_WhenValidDataProvided() {
        // Arrange
        when(issueTypeRepository.findById(1L)).thenReturn(Optional.of(testIssueType));
        when(modelMapper.map(testIssueDTO, Issue.class)).thenReturn(testIssue);
        when(modelMapper.map(testIssue, IssueDTO.class)).thenReturn(testIssueDTO);
        when(issueRepository.save(testIssue)).thenReturn(testIssue);

        // Act
        IssueDTO result = issueService.createIssue(testIssueDTO);

        // Assert
        assertNotNull(result);
        assertEquals("PROJ-1", result.getKey());
        assertEquals("Test issue", result.getSummary());
    }

    @Test
    void createIssue_ShouldThrowException_WhenIssueTypeNotFound() {
        // Arrange
        when(issueTypeRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            issueService.createIssue(testIssueDTO);
        });

        assertTrue(exception.getMessage().contains("Issue type not found"));
        verify(issueRepository, never()).save(any());
    }

    @Test
    void getIssueById_ShouldReturnIssueDTO_WhenIssueExists() {
        // Arrange
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));
        when(modelMapper.map(testIssue, IssueDTO.class)).thenReturn(testIssueDTO);

        // Act
        IssueDTO result = issueService.getIssueById(1L);

        // Assert
        assertNotNull(result);
        assertEquals("PROJ-1", result.getKey());
    }

    @Test
    void getIssueById_ShouldThrowException_WhenIssueNotFound() {
        // Arrange
        when(issueRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> {
            issueService.getIssueById(1L);
        });

        assertTrue(exception.getMessage().contains("Issue not found"));
    }

    @Test
    void getIssuesByProjectId_ShouldReturnListOfIssueDTOs() {
        // Arrange
        List<Issue> issueList = Arrays.asList(testIssue);
        when(issueRepository.findByProjectId(1L)).thenReturn(issueList);
        when(modelMapper.map(testIssue, IssueDTO.class)).thenReturn(testIssueDTO);

        // Act
        List<IssueDTO> result = issueService.getIssuesByProjectId(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("PROJ-1", result.get(0).getKey());
    }

    @Test
    void addComment_ShouldReturnCommentDTO_WhenValidDataProvided() {
        // Arrange
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));
        when(modelMapper.map(testCommentDTO, IssueComment.class)).thenReturn(testComment);
        when(modelMapper.map(testComment, CommentDTO.class)).thenReturn(testCommentDTO);
        when(issueCommentRepository.save(testComment)).thenReturn(testComment);

        // Act
        CommentDTO result = issueService.addComment(1L, testCommentDTO);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getIssueId());
        assertEquals("Test comment", result.getBody());
    }

    @Test
    void getCommentsForIssue_ShouldReturnListOfCommentDTOs() {
        // Arrange
        List<IssueComment> commentList = Arrays.asList(testComment);
        when(issueCommentRepository.findByIssueId(1L)).thenReturn(commentList);
        when(modelMapper.map(testComment, CommentDTO.class)).thenReturn(testCommentDTO);

        // Act
        List<CommentDTO> result = issueService.getCommentsForIssue(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Test comment", result.get(0).getBody());
    }
}