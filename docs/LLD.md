# Low-Level Design (LLD) - Defect Management Platform

This document provides detailed low-level design specifications for each microservice in the Defect Management Platform, including class diagrams, database schemas, API endpoints, and implementation details.

## Table of Contents
1. [Auth Service](#auth-service)
2. [User Service](#user-service)
3. [Project Service](#project-service)
4. [Issue Service](#issue-service)
5. [Notification Service](#notification-service)
6. [API Gateway](#api-gateway)
7. [Shared Components](#shared-components)
8. [Cross-Cutting Concerns](#cross-cutting-concerns)

---

## Auth Service

### Overview
The Auth Service handles authentication, authorization, and user management for the platform.

### Class Diagram
```
Auth Service Classes:
┌─────────────────────────────────────────────────────────────┐
│                    AuthController                           │
├─────────────────────────────────────────────────────────────┤
│ - authService: AuthService                                  │
│ + login(AuthRequest): ResponseEntity<AuthResponse>          │
│ + refreshToken(RefreshTokenRequest): ResponseEntity<?>      │
│ + logout(HttpServletRequest): ResponseEntity<?>             │
│ + validateToken(String): ResponseEntity<Boolean>            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                     AuthService                             │
├─────────────────────────────────────────────────────────────┤
│ - userRepository: UserRepository                            │
│ - roleRepository: RoleRepository                            │
│ - passwordEncoder: PasswordEncoder                          │
│ - jwtTokenProvider: JwtTokenProvider                        │
│ - authenticationManager: AuthenticationManager              │
│ + login(AuthRequest): AuthResponse                          │
│ + refreshToken(String): AuthResponse                        │
│ + logout(String): void                                      │
│ + validateToken(String): boolean                            │
│ + registerUser(UserRegistrationRequest): UserDto            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                   UserRepository                            │
├─────────────────────────────────────────────────────────────┤
│ + findByUsername(String): Optional<User>                    │
│ + findByEmail(String): Optional<User>                       │
│ + save(User): User                                          │
│ + existsByUsername(String): boolean                         │
│ + existsByEmail(String): boolean                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                   RoleRepository                            │
├─────────────────────────────────────────────────────────────┤
│ + findByName(String): Optional<Role>                        │
│ + save(Role): Role                                          │
│ + findAll(): List<Role>                                     │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema
Refer to the ER Diagram document for detailed schema. Key tables:
- `users`: id, username, password, email, first_name, last_name, enabled, created_date, updated_date
- `roles`: id, name, description
- `user_roles`: user_id (FK), role_id (FK)

### API Endpoints
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | /api/auth/login | Authenticate user | AuthRequest | AuthResponse |
| POST | /api/auth/refresh | Refresh access token | RefreshTokenRequest | AuthResponse |
| POST | /api/auth/logout | Logout user | None | ResponseEntity |
| GET | /api/auth/validate/{token} | Validate token | None | ResponseEntity<Boolean> |
| POST | /api/auth/register | Register new user | UserRegistrationRequest | UserDto |
| GET | /api/auth/users/{id} | Get user by ID | None | UserDto |
| GET | /api/auth/users | Get all users (paginated) | None | Page<UserDto> |
| PUT | /api/auth/users/{id} | Update user | UserUpdateRequest | UserDto |
| DELETE | /api/auth/users/{id} | Delete user | None | ResponseEntity |

### DTOs
```java
// AuthRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthRequest {
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;
}

// AuthResponse.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType = "Bearer";
    private long expiresIn;
    private UserDto user;
}

// UserDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDto {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private boolean enabled;
}

// RoleDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoleDto {
    private Long id;
    private String name;
    private String description;
}
```

### Security Configuration
- JWT token expiration: 15 minutes for access token, 7 days for refresh token
- Password encoding: BCrypt with strength 12
- Token secret: Environment variable or secure vault
- HTTPS required in production
- CORS configuration for frontend domains

### Exception Handling
- GlobalExceptionHandler for common exceptions
- Custom exceptions: InvalidCredentialsException, TokenExpiredException, UserNotFoundException
- Standard error response format with timestamp, status, error code, message, and details

---

## User Service

### Overview
The User Service manages user profiles, preferences, and user-related operations.

### Class Diagram
```
User Service Classes:
┌─────────────────────────────────────────────────────────────┐
│                  UserController                             │
├─────────────────────────────────────────────────────────────┤
│ - userService: UserService                                  │
│ + getUserById(Long): ResponseEntity<UserDto>                │
│ + getCurrentUser(): ResponseEntity<UserDto>                 │
│ + updateUser(Long, UserUpdateRequest): ResponseEntity<UserDto>│
│ + searchUsers(SearchRequest): ResponseEntity<Page<UserDto>> │
│ + updatePreferences(Long, UserPreferenceRequest): ResponseEntity<UserPreferenceDto>│
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                    UserService                              │
├─────────────────────────────────────────────────────────────┤
│ - userRepository: UserRepository                            │
│ - userPreferenceRepository: UserPreferenceRepository        │
│ - authServiceClient: AuthServiceClient (Feign)              │
│ + getUserById(Long): UserDto                                │
│ + getCurrentUser(): UserDto                                 │
│ + updateUser(Long, UserUpdateRequest): UserDto              │
│ + searchUsers(SearchRequest): Page<UserDto>                 │
│ + updatePreferences(Long, UserPreferenceRequest): UserPreferenceDto│
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                 UserRepository                              │
├─────────────────────────────────────────────────────────────┤
│ + findById(Long): Optional<User>                            │
│ + findByUsername(String): Optional<User>                    │
│ + findByEmail(String): Optional<User>                       │
│ + findAll(Pageable): Page<User>                             │
│ + save(User): User                                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│             UserPreferenceRepository                        │
├─────────────────────────────────────────────────────────────┤
│ + findByUserId(Long): Optional<UserPreference>              │
│ + save(UserPreference): UserPreference                      │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema
- `users`: Shared with Auth Service (same table)
- `user_preferences`: id (FK to users), theme, notification_settings (JSON), created_date, updated_date

### API Endpoints
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | /api/users/{id} | Get user by ID | None | UserDto |
| GET | /api/users/me | Get current user | None | UserDto |
| PUT | /api/users/{id} | Update user | UserUpdateRequest | UserDto |
| GET | /api/users/search | Search users | SearchRequest | Page<UserDto> |
| GET | /api/users/{id}/preferences | Get user preferences | None | UserPreferenceDto |
| PUT | /api/users/{id}/preferences | Update preferences | UserPreferenceRequest | UserPreferenceDto |
| GET | /api/users/stats | Get user statistics | None | UserStatsDto |

### DTOs
```java
// UserUpdateRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserUpdateRequest {
    @Size(max = 50, message = "First name must not exceed 50 characters")
    private String firstName;

    @Size(max = 50, message = "Last name must not exceed 50 characters")
    private String lastName;

    @Email(message = "Email should be valid")
    private String email;
}

// UserPreferenceDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPreferenceDto {
    private Long userId;
    private String theme; // light, dark, auto
    private NotificationSettingsDto notificationSettings;
}

// NotificationSettingsDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationSettingsDto {
    private boolean emailEnabled;
    private boolean inAppEnabled;
    private boolean issueAssigned;
    private boolean issueCommented;
    private boolean issueStatusChanged;
    private boolean issueMentioned;
    private boolean projectInvited;
}
```

### Feign Clients
- AuthServiceClient: For validating tokens and getting user roles
- NotificationServiceClient: For sending notifications on profile updates
- ProjectServiceClient: For getting user's projects

---

## Project Service

### Overview
The Project Service handles project creation, management, and project membership.

### Class Diagram
```
Project Service Classes:
┌─────────────────────────────────────────────────────────────┐
│                 ProjectController                           │
├─────────────────────────────────────────────────────────────┤
│ - projectService: ProjectService                            │
│ + createProject(ProjectCreateRequest): ResponseEntity<ProjectDto>│
│ + getProjectById(Long): ResponseEntity<ProjectDto>          │
│ + getProjectByKey(String): ResponseEntity<ProjectDto>       │
│ + getAllProjects(Pageable): ResponseEntity<Page<ProjectDto>>│
│ + updateProject(Long, ProjectUpdateRequest): ResponseEntity<ProjectDto>│
│ + deleteProject(Long): ResponseEntity<Void>                 │
│ + addMember(Long, ProjectMemberRequest): ResponseEntity<ProjectMemberDto>│
│ + removeMember(Long, Long): ResponseEntity<Void>            │
│ + updateMemberRole(Long, Long, String): ResponseEntity<ProjectMemberDto>│
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                  ProjectService                             │
├─────────────────────────────────────────────────────────────┤
│ - projectRepository: ProjectRepository                      │
│ - projectMemberRepository: ProjectMemberRepository          │
│ - userServiceClient: UserServiceClient (Feign)              │
│ + createProject(ProjectCreateRequest): ProjectDto           │
│ + getProjectById(Long): ProjectDto                          │
│ + getProjectByKey(String): ProjectDto                       │
│ + getAllProjects(Pageable): Page<ProjectDto>                │
│ + updateProject(Long, ProjectUpdateRequest): ProjectDto     │
│ + deleteProject(Long): void                                 │
│ + addMember(Long, ProjectMemberRequest): ProjectMemberDto   │
│ + removeMember(Long projectId, Long userId): void           │
│ + updateMemberRole(Long projectId, Long userId, String role): ProjectMemberDto│
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                 ProjectRepository                           │
├─────────────────────────────────────────────────────────────┤
│ + findById(Long): Optional<Project>                         │
│ + findByKey(String): Optional<Project>                      │
│ + findAll(Pageable): Page<Project>                          │
│ + save(Project): Project                                    │
│ + existsByKey(String): boolean                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│             ProjectMemberRepository                         │
├─────────────────────────────────────────────────────────────┤
│ + findByProjectIdAndUserId(Long, Long): Optional<ProjectMember>│
│ + findByProjectId(Long): List<ProjectMember>                │
│ + findByUserId(Long): List<ProjectMember>                   │
│ + save(ProjectMember): ProjectMember                        │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema
- `projects`: id, key, name, description, lead_id (FK to users), created_date, updated_date
- `project_members`: project_id (FK), user_id (FK), role, joined_date

### API Endpoints
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | /api/projects | Create project | ProjectCreateRequest | ProjectDto |
| GET | /api/projects/{id} | Get project by ID | None | ProjectDto |
| GET | /api/projects/key/{key} | Get project by key | None | ProjectDto |
| GET | /api/projects | Get all projects (paginated) | None | Page<ProjectDto> |
| PUT | /api/projects/{id} | Update project | ProjectUpdateRequest | ProjectDto |
| DELETE | /api/projects/{id} | Delete project | None | ResponseEntity |
| POST | /api/projects/{id}/members | Add member to project | ProjectMemberRequest | ProjectMemberDto |
| DELETE | /api/projects/{id}/members/{userId} | Remove member from project | None | ResponseEntity |
| PUT | /api/projects/{id}/members/{userId}/role | Update member role | None | ProjectMemberDto |
| GET | /api/projects/{id}/members | Get project members | None | Page<ProjectMemberDto> |
| GET | /api/users/{userId}/projects | Get user's projects | None | Page<ProjectDto> |

### DTOs
```java
// ProjectCreateRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectCreateRequest {
    @NotBlank(message = "Project key is required")
    @Size(min = 2, max = 20, message = "Project key must be between 2 and 20 characters")
    private String key;

    @NotBlank(message = "Project name is required")
    @Size(min = 2, max = 200, message = "Project name must be between 2 and 200 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @NotNull(message = "Lead ID is required")
    @Min(value = 1, message = "Lead ID must be greater than 0")
    private Long leadId;
}

// ProjectDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectDto {
    private Long id;
    private String key;
    private String name;
    private String description;
    private Long leadId;
    private String leadName; // Denormalized for performance
    private Integer memberCount;
    private Date createdDate;
    private Date updatedDate;
}

// ProjectMemberDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMemberDto {
    private Long projectId;
    private Long userId;
    private String username;
    private String role; // OWNER, ADMIN, MEMBER
    private Date joinedDate;
}

// ProjectMemberRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMemberRequest {
    @NotNull(message = "User ID is required")
    @Min(value = 1, message = "User ID must be greater than 0")
    private Long userId;

    @NotNull(message = "Role is required")
    @Pattern(regexp = "OWNER|ADMIN|MEMBER", message = "Role must be OWNER, ADMIN, or MEMBER")
    private String role;
}
```

### Business Rules
1. Project keys must be unique across all projects
2. Only project owners can delete projects
3. Project leads are automatically added as OWNER members
4. Users can have different roles in different projects
5. At least one owner must exist for each project

---

## Issue Service

### Overview
The Issue Service is the core service handling issue/defect tracking, workflows, comments, and attachments.

### Class Diagram (Simplified - Core Components)
```
Issue Service Classes:
┌─────────────────────────────────────────────────────────────┐
│                  IssueController                            │
├─────────────────────────────────────────────────────────────┤
│ - issueService: IssueService                                │
│ + createIssue(IssueCreateRequest): ResponseEntity<IssueDto> │
│ + getIssueById(Long): ResponseEntity<IssueDto>              │
│ + getIssueByKey(String): ResponseEntity<IssueDto>           │
│ + getIssues(IssueFilterRequest): ResponseEntity<Page<IssueDto>>│
│ + updateIssue(Long, IssueUpdateRequest): ResponseEntity<IssueDto>│
│ + deleteIssue(Long): ResponseEntity<Void>                   │
│ + assignIssue(Long, AssigneeRequest): ResponseEntity<IssueDto>│
│ + updateIssueStatus(Long, IssueStatusUpdateRequest): ResponseEntity<IssueDto>│
│ + addComment(Long, CommentCreateRequest): ResponseEntity<CommentDto>│
│ + getComments(Long): ResponseEntity<List<CommentDto>>       │
│ + addAttachment(Long, MultipartFile): ResponseEntity<AttachmentDto>│
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                    IssueService                             │
├─────────────────────────────────────────────────────────────┤
│ - issueRepository: IssueRepository                          │
│ - issueTypeRepository: IssueTypeRepository                  │
│ - labelRepository: LabelRepository                          │
│ - commentRepository: CommentRepository                      │
│ - attachmentRepository: AttachmentRepository                │
│ - workflowService: WorkflowService                          │
│ - projectServiceClient: ProjectServiceClient (Feign)        │
│ - userServiceClient: UserServiceClient (Feign)              │
│ - notificationServiceClient: NotificationServiceClient (Feign)│
│ + createIssue(IssueCreateRequest): IssueDto                 │
│ + getIssueById(Long): IssueDto                              │
│ + getIssueByKey(String): IssueDto                           │
│ + getIssues(IssueFilterRequest): Page<IssueDto>             │
│ + updateIssue(Long, IssueUpdateRequest): IssueDto           │
│ + deleteIssue(Long): void                                   │
│ + assignIssue(Long, AssigneeRequest): IssueDto              │
│ + updateIssueStatus(Long, IssueStatusUpdateRequest): IssueDto│
│ + addComment(Long, CommentCreateRequest): CommentDto        │
│ + getComments(Long): List<CommentDto>                       │
│ + addAttachment(Long, MultipartFile): AttachmentDto         │
│ + getWorkflowForIssue(Long issueId): Workflow               │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                 IssueRepository                             │
├─────────────────────────────────────────────────────────────┤
│ + findById(Long): Optional<Issue>                           │
│ + findByKey(String): Optional<Issue>                        │
│ + findByProjectId(Long): List<Issue>                        │
│ + findByAssigneeId(Long): List<Issue>                       │
│ + findByReporterId(Long): List<Issue>                       │
│ + findByIssueTypeId(Long): List<Issue>                      │
│ + findByStatus(String): List<Issue>                         │
│ + findByPriority(String): List<Issue>                       │
│ + findAll(Predicate, Pageable): Page<Issue>                 │
│ + save(Issue): Issue                                        │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                IssueTypeRepository                          │
├─────────────────────────────────────────────────────────────┤
│ + findById(Long): Optional<IssueType>                       │
│ + findByName(String): Optional<IssueType>                   │
│ + findAll(): List<IssueType>                                │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                   LabelRepository                           │
├─────────────────────────────────────────────────────────────┤
│ + findById(Long): Optional<Label>                           │
│ + findByName(String): Optional<Label>                       │
│ + findAll(): List<Label>                                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│               CommentRepository                             │
├─────────────────────────────────────────────────────────────┤
│ + findByIssueId(Long): List<Comment>                        │
│ + save(Comment): Comment                                    │
│ + deleteById(Long): void                                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│             AttachmentRepository                            │
├─────────────────────────────────────────────────────────────┤
│ + findByIssueId(Long): List<Attachment>                     │
│ + save(Attachment): Attachment                              │
│ + deleteById(Long): void                                    │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema
Refer to ER Diagram. Key tables:
- `issue_types`: id, name, description
- `issues`: id, key, project_id, summary, description, issue_type_id, assignee_id, reporter_id, priority, status, created_date, updated_date
- `labels`: id, name, color, description
- `issue_labels`: issue_id (FK), label_id (FK)
- `issue_comments`: id, issue_id, author_id, content, created_date, updated_date
- `issue_attachments`: id, issue_id, file_name, file_url, uploaded_by, uploaded_date
- `workflows`: id, name, description, is_default
- `workflow_transitions`: id, workflow_id, from_status, to_status, transition_name, condition

### API Endpoints
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | /api/issues | Create issue | IssueCreateRequest | IssueDto |
| GET | /api/issues/{id} | Get issue by ID | None | IssueDto |
| GET | /api/issues/key/{key} | Get issue by key | None | IssueDto |
| GET | /api/issues | Get issues (filtered/paginated) | IssueFilterRequest | Page<IssueDto> |
| PUT | /api/issues/{id} | Update issue | IssueUpdateRequest | IssueDto |
| DELETE | /api/issues/{id} | Delete issue | None | ResponseEntity |
| POST | /api/issues/{id}/assignee | Assign issue | AssigneeRequest | IssueDto |
| PUT | /api/issues/{id}/status | Update issue status | IssueStatusUpdateRequest | IssueDto |
| POST | /api/issues/{id}/comments | Add comment | CommentCreateRequest | CommentDto |
| GET | /api/issues/{id}/comments | Get issue comments | None | List<CommentDto> |
| POST | /api/issues/{id}/attachments | Add attachment | MultipartFile | AttachmentDto |
| GET | /api/issues/{id}/attachments | Get issue attachments | None | List<AttachmentDto> |
| DELETE | /api/issues/{id}/attachments/{attachmentId} | Delete attachment | None | ResponseEntity |
| GET | /api/issues/{id}/workflow | Get issue workflow | None | WorkflowDto |
| GET | /api/issues/stats | Get issue statistics | None | IssueStatsDto |

### DTOs
```java
// IssueCreateRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueCreateRequest {
    @NotBlank(message = "Issue key is required")
    @Size(min = 2, max = 100, message = "Issue key must be between 2 and 100 characters")
    private String key;

    @NotNull(message = "Project ID is required")
    @Min(value = 1, message = "Project ID must be greater than 0")
    private Long projectId;

    @NotBlank(message = "Summary is required")
    @Size(min = 3, max = 200, message = "Summary must be between 3 and 200 characters")
    private String summary;

    @Size(max = 4000, message = "Description must not exceed 4000 characters")
    private String description;

    @NotNull(message = "Issue Type ID is required")
    @Min(value = 1, message = "Issue Type ID must be greater than 0")
    private Long issueTypeId;

    private Long assigneeId; // Can be null for unassigned

    @NotNull(message = "Reporter ID is required")
    @Min(value = 1, message = "Reporter ID must be greater than 0")
    private Long reporterId;

    @NotNull(message = "Priority is required")
    private Priority priority;

    @NotNull(message = "Status is required")
    private Status status;

    private List<Long> labelIds; // For associating labels with the issue
}

// IssueDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueDto {
    private Long id;
    private String key;
    private Long projectId;
    private String projectKey; // Denormalized
    private String projectName; // Denormalized
    private String summary;
    private String description;
    private Long issueTypeId;
    private String issueTypeName; // Denormalized
    private Long assigneeId;
    private String assigneeName; // Denormalized
    private Long reporterId;
    private String reporterName; // Denormalized
    private Priority priority;
    private Status status;
    private List<Long> labelIds;
    private List<LabelDto> labels; // Denormalized for performance
    private Date createdDate;
    private Date updatedDate;
}

// CommentCreateRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentCreateRequest {
    @NotBlank(message = "Comment content is required")
    @Size(max = 10000, message = "Comment content must not exceed 10000 characters")
    private String content;
}

// CommentDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommentDto {
    private Long id;
    private Long issueId;
    private Long authorId;
    private String authorName; // Denormalized
    private String content;
    private Date createdDate;
    private Date updatedDate;
}

// AttachmentDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttachmentDto {
    private Long id;
    private Long issueId;
    private String fileName;
    private String fileUrl;
    private Long uploadedBy;
    private String uploadedByName; // Denormalized
    private Date uploadedDate;
    private Long fileSize;
    private String contentType;
}

// IssueFilterRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueFilterRequest {
    private Long projectId;
    private Long issueTypeId;
    private Long assigneeId;
    private Long reporterId;
    private Priority priority;
    private Status status;
    private List<Long> labelIds;
    private String searchText; // Search in summary/description
    private Date createdAfter;
    private Date createdBefore;
    private Date updatedAfter;
    private Date updatedBefore;
    private String sortBy; // createdDate, updatedDate, priority, etc.
    private String sortDirection; // asc, desc
    private int page = 0;
    private int size = 20;
}
```

### Enums
```java
// Priority.java
public enum Priority {
    LOWEST, LOW, MEDIUM, HIGH, HIGHEST
}

// Status.java
public enum Status {
    TODO, IN_PROGRESS, IN_REVIEW, DONE
}
```

### Workflow Engine
The workflow service manages issue status transitions:
- Workflows define allowed transitions between statuses
- Each workflow can be associated with issue types and/or projects
- Default workflow: TODO → IN_PROGRESS → IN_REVIEW → DONE
- Transitions can have conditions (JQL-like expressions)
- Workflow validation ensures only valid transitions are allowed

### Business Rules
1. Issue keys must be unique within a project (format: PROJECT-123)
2. Only assigned users or reporters can update certain fields
3. Workflow transitions must be valid according to the issue's workflow
4. At least one workflow must exist in the system
5. Issues must have a valid project association
6. Labels can be reused across issues and projects

### Search Capabilities
- Text search in summary and description
- Filter by project, issue type, assignee, reporter, priority, status, labels
- Date range filtering (created/updated)
- Sorting by various fields
- Pagination support

---

## Notification Service

### Overview
The Notification Service handles email and in-app notifications for the platform.

### Class Diagram
```
Notification Service Classes:
┌─────────────────────────────────────────────────────────────┐
│                NotificationController                       │
├─────────────────────────────────────────────────────────────┤
│ - notificationService: NotificationService                  │
│ + getNotifications(NotificationFilterRequest): ResponseEntity<Page<NotificationDto>>│
│ + markAsRead(Long): ResponseEntity<Void>                    │
│ + markAllAsRead(): ResponseEntity<Void>                     │
│ + getUnreadCount(): ResponseEntity<Long>                    │
│ + getNotificationTypes(): ResponseEntity<List<String>>      │
│ + testEmail(TestEmailRequest): ResponseEntity<Void>         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│               NotificationService                           │
├─────────────────────────────────────────────────────────────┤
│ - notificationRepository: NotificationRepository            │
│ - notificationPreferenceRepository: NotificationPreferenceRepository │
│ - emailService: EmailService                                │
│ - userServiceClient: UserServiceClient (Feign)              │
│ - issueServiceClient: IssueServiceClient (Feign)            │
│ - projectServiceClient: ProjectServiceClient (Feign)        │
│ + getNotifications(NotificationFilterRequest): Page<NotificationDto>│
│ + markAsRead(Long): void                                    │
│ + markAllAsRead(): void                                     │
│ + getUnreadCount(): Long                                    │
│ + getNotificationTypes(): List<String>                      │
│ + sendNotification(NotificationEvent): void                 │
│ + testEmail(TestEmailRequest): void                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│           NotificationRepository                            │
├─────────────────────────────────────────────────────────────┤
│ + findByRecipientId(Long): List<Notification>               │
│ + findByRecipientIdAndIsRead(Long, boolean): List<Notification>│
│ + findById(Long): Optional<Notification>                    │
│ + save(Notification): Notification                          │
│ + deleteById(Long): void                                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┐
│      NotificationPreferenceRepository                       │
├─────────────────────────────────────────────────────────────┤
│ + findByUserId(Long): Optional<NotificationPreference>      │
│ + save(NotificationPreference): NotificationPreference      │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema
- `notifications`: id, recipient_id, sender_id, type, title, message, entity_type, entity_id, is_read, read_date, created_date, updated_date
- `email_queue`: id, recipient_email, subject, body, is_sent, sent_date, attempt_count, last_attempt, created_date, updated_date
- `notification_preferences`: user_id (FK), issue_assigned, issue_commented, issue_status_changed, issue_mentioned, project_invited, created_date, updated_date

### API Endpoints
| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | /api/notifications | Get notifications (filtered/paginated) | NotificationFilterRequest | Page<NotificationDto> |
| GET | /api/notifications/unread-count | Get unread notification count | None | Long |
| PUT | /api/notifications/{id}/read | Mark notification as read | None | ResponseEntity |
| PUT | /api/notifications/read-all | Mark all notifications as read | None | ResponseEntity |
| GET | /api/notifications/types | Get available notification types | None | List<String> |
| POST | /api/notifications/test-email | Test email configuration | TestEmailRequest | ResponseEntity |
| GET | /api/notifications/stats | Get notification statistics | None | NotificationStatsDto |

### DTOs
```java
// NotificationDto.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDto {
    private Long id;
    private Long recipientId;
    private String recipientName; // Denormalized
    private Long senderId;
    private String senderName; // Denormalized (can be null)
    private String type;
    private String title;
    private String message;
    private String entityType;
    private Long entityId;
    private boolean isRead;
    private Date readDate;
    private Date createdDate;
    private Date updatedDate;
}

// NotificationFilterRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationFilterRequest {
    private Long recipientId;
    private Boolean isRead;
    private String type;
    private String entityType;
    private Long entityId;
    private Date createdAfter;
    private Date createdBefore;
    private String sortBy = "createdDate";
    private String sortDirection = "desc";
    private int page = 0;
    private int size = 20;
}

// NotificationEvent.java (internal)
@Data
@AllArgsConstructor
public class NotificationEvent {
    private Long recipientId;
    private Long senderId;
    private String type;
    private String title;
    private String message;
    private String entityType;
    private Long entityId;
}

// TestEmailRequest.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestEmailRequest {
    @Email(message = "Please provide a valid email address")
    private String recipientEmail;
    private String subject;
    private String body;
}
```

### Notification Types
The system supports these notification types:
- ISSUE_ASSIGNED: When an issue is assigned to a user
- ISSUE_COMMENTED: When a comment is added to an issue
- ISSUE_STATUS_CHANGED: When an issue status changes
- ISSUE_MENTIONED: When a user is mentioned in an issue comment
- PROJECT_INVITED: When a user is invited to a project
- ISSUE_CREATED: When a new issue is created (for watchers)
- DUE_DATE_APPROACHING: When an issue due date is approaching
- OVERDUE_ISSUE: When an issue is overdue

### Email Configuration
- SMTP host, port, username, password from environment variables
- TLS/SSL support
- Template-based email generation (Thymeleaf or similar)
- Asynchronous email processing via queue
- Retry mechanism for failed email deliveries
- Bounce handling and complaint processing

### In-App Notifications
- Stored in database for persistence
- Real-time updates via WebSocket (future enhancement)
- Pagination and filtering support
- Read/unread status tracking
- Automatic cleanup of old notifications (configurable)

### Business Rules
1. Users can configure their notification preferences
2. Notifications are sent asynchronously to avoid blocking API responses
3. Email notifications respect user preferences
4. In-app notifications are stored indefinitely (or until manually deleted)
5. Notification templates are customizable
6. Rate limiting prevents notification spam

---

## API Gateway

### Overview
The API Gateway serves as the entry point for all client requests, handling cross-cutting concerns.

### Class Diagram
```
API Gateway Classes:
┌─────────────────────────────────────────────────────────────┐
│                 GatewayConfig                               │
├─────────────────────────────────────────────────────────────┤
│ - routeLocator: RouteLocator                                │
│ + gatewayRoutes(): RouteLocator                             │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┘
│              AuthFilter                                     │
├─────────────────────────────────────────────────────────────┤
│ - jwtTokenProvider: JwtTokenProvider                        │
│ - authServiceClient: AuthServiceClient (Feign)              │
│ + filter(ServerWebExchange, GatewayFilterChain): Mono<Void> │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┘
│              RateLimitFilter                                │
├─────────────────────────────────────────────────────────────┤
│ - redisCache: RedisCache                                    │
│ + filter(ServerWebExchange, GatewayFilterChain): Mono<Void> │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────┘
│              LoggingFilter                                  │
├─────────────────────────────────────────────────────────────┤
│ + filter(ServerWebExchange, GatewayFilterChain): Mono<Void> │
└─────────────────────────────────────────────────────────────┘
```

### Responsibilities
1. **Request Routing**: Routes requests to appropriate microservices based on path
2. **Authentication**: Validates JWT tokens and extracts user information
3. **Authorization**: Checks permissions for certain endpoints (basic level)
4. **Rate Limiting**: Prevents abuse using token bucket algorithm
5. **Logging**: Logs all requests and responses with correlation IDs
6. **SSL Termination**: Handles HTTPS encryption/decryption
7. **CORS Handling**: Manages Cross-Origin Resource Sharing
8. **Request/Response Transformation**: Modifies headers, adds correlation IDs
9. **Circuit Breaker**: Prevents cascade failures using Resilience4j
10. **Load Balancing**: Distributes requests across service instances

### Routes Configuration
| Path Pattern | Service ID | Description |
|--------------|------------|-------------|
| /api/auth/** | auth-service | Authentication endpoints |
| /api/users/** | user-service | User management endpoints |
| /api/projects/** | project-service | Project management endpoints |
| /api/issues/** | issue-service | Issue tracking endpoints |
| /api/notifications/** | notification-service | Notification endpoints |
| /api/health/** | gateway | Gateway health checks |
| /api/info/** | gateway | Gateway information |

### Cross-Cutting Concerns Implementation

#### Authentication Flow
1. Request arrives at API Gateway
2. AuthFilter extracts JWT from Authorization header
3. Token is validated (signature, expiration)
4. User information is extracted from token
5. Request headers are enriched with user info (X-User-ID, X-Username, X-Roles)
6. Request is forwarded to appropriate service
6. Services can trust the user information from headers

#### Rate Limiting Algorithm
- Token bucket algorithm implemented with Redis
- Configurable limits per IP address or API key
- Different limits for different endpoint types (auth vs others)
- Distributed across gateway instances
- Configurable burst capacity and refill rate

#### Logging Format
JSON structured logging with:
- timestamp, level, logger name
- request method, path, query parameters
- response status, response time
- user ID (if authenticated)
- correlation ID (for request tracing)
- request ID (for debugging)
- IP address, user agent

#### Circuit Breaker Configuration
- Failure threshold: 50% failures in 10 seconds
- Timeout duration: 60 seconds
- Slow call rate threshold: 100 calls, 50% slower than 5s
- Slow call duration threshold: 5 seconds
- Minimum number of calls: 20
- Permitted number of calls in half-open state: 10

---

## Shared Components

### Common Libraries
All services share these common components:

#### 1. Common Exceptions
```java
// BaseException.java
@Getter
public abstract class BaseException extends RuntimeException {
    private final String errorCode;
    private final int httpStatus;

    public BaseException(String message, String errorCode, int httpStatus) {
        super(message);
        this.errorCode = errorCode;
        this.httpStatus = httpStatus;
    }
}

// ValidationException.java
public class ValidationException extends BaseException {
    public ValidationException(String message) {
        super(message, "VALIDATION_ERROR", HttpStatus.BAD_REQUEST.value());
    }
}

// ResourceNotFoundException.java
public class ResourceNotFoundException extends BaseException {
    public ResourceNotFoundException(String resourceName, Long id) {
        super(String.format("%s not found with id: %d", resourceName, id),
              "RESOURCE_NOT_FOUND", HttpStatus.NOT_FOUND.value());
    }
}

// AccessDeniedException.java
public class AccessDeniedException extends BaseException {
    public AccessDeniedException(String message) {
        super(message, "ACCESS_DENIED", HttpStatus.FORBIDDEN.value());
    }
}
```

#### 2. Common Utilities
```java
// ResponseUtil.java
public class ResponseUtil {
    public static <T> ResponseEntity<ApiResponse<T>> success(T data) {
        return ResponseEntity.ok(new ApiResponse<>(true, data, null));
    }

    public static <T> ResponseEntity<ApiResponse<T>> error(String message, String errorCode) {
        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, message, errorCode));
    }
}

// ApiResponse.java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApiResponse<T> {
    private boolean success;
    private T data;
    private String message;
    private String errorCode;
    private LocalDateTime timestamp = LocalDateTime.now();
}
```

#### 3. Common Constants
```java
// Constants.java
public class Constants {
    public static final String HEADER_CORRELATION_ID = "X-Correlation-ID";
    public static final String HEADER_USER_ID = "X-User-ID";
    public static final String HEADER_USERNAME = "X-Username";
    public static final String HEADER_ROLES = "X-Roles";
    public static final String HEADER_REQUEST_ID = "X-Request-ID";

    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_USER = "USER";
    public static final String ROLE_MANAGER = "MANAGER";

    public static final String ISSUE_PRIORITY_LOWEST = "LOWEST";
    public static final String ISSUE_PRIORITY_LOW = "LOW";
    public static final String ISSUE_PRIORITY_MEDIUM = "MEDIUM";
    public static final String ISSUE_PRIORITY_HIGH = "HIGH";
    public static final String ISSUE_PRIORITY_HIGHEST = "HIGHEST";

    public static final String ISSUE_STATUS_TODO = "TODO";
    public static final String ISSUE_STATUS_IN_PROGRESS = "IN_PROGRESS";
    public static final String ISSUE_STATUS_IN_REVIEW = "IN_REVIEW";
    public static final String ISSUE_STATUS_DONE = "DONE";
}
```

### Shared Infrastructure Components

#### 1. Database Connection Pool
- HikariCP configuration (default in Spring Boot 3.x)
- Minimum idle: 5
- Maximum pool size: 20
- Connection timeout: 30 seconds
- Idle timeout: 600 seconds
- Max lifetime: 1800000 ms (30 minutes)

#### 2. Object Mapper Configuration
- Jackson 2.x with:
  - Serialization: WriteDatesAsTimestamps = false
  - Deserialization: FailOnUnknownProperties = false
  - Property naming: SNAKE_CASE
  - Module: JavaTimeModule for Java 8 date/time
  - Module: ParameterNamesModule for constructor parameters

#### 3. Validation Configuration
- Method validation enabled
- Constraint validation factory: Spring's ConstraintValidatorFactory
- Message interpolation: Spring's MessageSourceResolving

#### 4. Logging Configuration
- Logback with Logstash encoder for JSON logs
- Console appender for development
- Rolling file appender for production
- Async appender for high-throughput scenarios
- Custom fields: traceId, spanId, serviceName, version

---

## Cross-Cutting Concerns

### 1. Monitoring and Observability

#### Metrics Collection
Each service exposes:
- JVM metrics (memory, garbage collection, threads)
- Application metrics (HTTP requests, database queries, cache hits)
- Business metrics (issues created, users logged in, notifications sent)
- Custom metrics via @Timed and @Counted annotations

Endpoint: `/actuator/prometheus` (scraped by Prometheus)

#### Health Checks
Each service provides:
- Liveness probe: `/actuator/health/liveness`
- Readiness probe: `/actuator/health/readiness`
- Detailed health: `/actuator/health`

Components checked:
- Database connectivity
- Disk space
- Custom business logic health
- Dependency service health (via circuit breaker)

#### Distributed Tracing
- OpenTelemetry instrumentation
- Automatic instrumentation for:
  - HTTP/Servlet calls
  - Spring Data JPA
  - Redis operations
  - Messaging systems
- Manual instrumentation for business logic
- Trace context propagation via headers
- Integration with Jaeger/Tempo/Tracing backend

#### Logging Standards
- JSON format for all logs
- Correlation ID propagation across services
- Standard fields: timestamp, level, logger, message, traceId, spanId
- Service-specific fields: serviceName, version, instanceId
- Log levels: ERROR, WARN, INFO, DEBUG, TRACE
- Structured logging for machine parsing
- Human-readable format for development

### 2. Security Implementation

#### Authentication
- JWT tokens signed with RS256 or HS256
- Access token expiration: 15 minutes
- Refresh token expiration: 7 days
- Token revocation via blacklist (Redis) or versioning
- Password reset via secure token flow
- Account lockout after failed attempts

#### Authorization
- Role-Based Access Control (RBAC)
- Method-level security with @PreAuthorize
- Resource-based access control (check ownership)
- Permission definitions stored in database (future enhancement)
- Audit logging for authorization decisions

#### Data Protection
- Encryption at rest for sensitive data (PII, credentials)
- Field-level encryption for highly sensitive fields
- Key management via HashiCorp Vault or AWS KMS
- Regular key rotation procedures
- Data masking in logs and error messages

#### Secure Communication
- TLS 1.3 for all service-to-service communication
- Certificate pinning for critical integrations
- HTTP Strict Transport Security (HSTS)
- Content Security Policy (CSP)
- X-Content-Type-Options, X-Frame-Options, XXSSProtection
- Referrer Policy, Permissions Policy

### 3. Reliability Patterns

#### Circuit Breaker
- Applied to all external service calls
- Configuration per dependency based on SLA
- Metrics collection for circuit breaker states
- Alerting on open circuit breaker states
- Fallback responses for degraded functionality

#### Bulkhead
- Thread pool isolation for different call types
- Semaphore-based bulkhead for concurrent call limits
- Different pool sizes for critical vs non-critical calls
- Queue rejection policies

#### Retry Mechanism
- Exponential backoff with jitter
- Configurable maximum attempts
- Retryable exceptions defined per service
- Circuit breaker integration to prevent retrying broken services
- Logging of retry attempts

#### Timeout Configuration
- Connection timeout: 5 seconds
- Read timeout: 30 seconds
- Different timeouts for different service types
- Configurable per dependency
- Timeout propagation to callers

### 4. Data Management Strategies

#### Database Per Service
- Each service owns its database schema
- No shared tables between services
- Data consistency achieved through:
  - Synchronous API calls for strong consistency
  - Eventual consistency via message queues (future)
  - Saga pattern for distributed transactions (future)
- Database technology: MySQL 8.x (can vary per service if needed)

#### Caching Strategy
- Redis as primary cache provider
- Cache-aside pattern for read-heavy data
- Write-through or write-behind for specific use cases
- Cache invalidation strategies:
  - Time-based (TTL)
  - Event-based (invalidation messages)
  - Write-based (update/delete triggers)
- Cache warming during startup
- Monitoring of cache hit/miss ratios

#### Database Optimization
- Connection pooling tuned per service workload
- Read replicas for read-heavy services
- Indexing strategy based on query patterns
- Partitioning for large tables (issue_comments, issue_attachments)
- Archiving strategy for historical data
- Backup and disaster recovery procedures

### 5. API Design Standards

#### RESTful Principles
- Resource-oriented URLs
- HTTP methods: GET, POST, PUT, PATCH, DELETE
- Proper status codes (2xx, 4xx, 5xx)
- HATEOAS links for discoverability (planned)
- Versioning via URL path (/api/v1/)
- Content negotiation (JSON primary, XML optional)

#### Request/Response Standards
- Standard envelope format for all responses
- Consistent error response format
- Pagination using page/size parameters
- Sorting using sort and sortDir parameters
- Filtering using specific field parameters
- Search using q parameter for text search
- Date format: ISO 8601 (yyyy-MM-dd'T'HH:mm:ss.SSSZ)
- Boolean values: true/false (lowercase)

#### Validation Standards
- Input validation using Jakarta Validation annotations
- Custom validators for complex business rules
- Validation groups for different operation types
- Consistent error messages
- Field-level error details in response
- Validation failure stops processing early

#### Documentation Standards
- OpenAPI 3.0 specification for each service
- Swagger UI for interactive documentation
- Examples for all request/response bodies
- Detailed descriptions for endpoints and parameters
- Authentication requirements clearly marked
- Rate limiting and quota information
- Deprecation notices for old endpoints

## Implementation Guidelines

### Coding Standards
- Follow Google Java Style Guide
- Maximum line length: 120 characters
- Meaningful names for variables, methods, classes
- Small, focused methods (max 20 lines)
- Single responsibility principle for classes
- Dependency injection via constructor
- Immutable objects where possible
- Fail fast principle
- Handle checked exceptions appropriately

### Testing Strategy
- Unit testing: JUnit 5 + Mockito (target 80%+ coverage)
- Integration testing: Testcontainers for databases, message queues
- Contract testing: Pact for service-to-service contracts
- Performance testing: JMeter or Gatling
- Security testing: OWASP ZAP or similar
- Chaos testing: Latency injection, failure simulation
- Test data builders for complex objects
- Property-based testing: jqwik for edge cases

### Deployment Considerations
- Docker images based on Eclipse Temurin JDK 21
- Multi-stage builds for minimal image size
- Health check endpoints in Dockerfile
- Non-root user for container execution
- Resource limits (CPU/memory) defined in deployment
- Logging to stdout/stderr for container orchestration
- Environment-specific configuration via profiles
- Secret management via Kubernetes secrets or HashiCorp Vault
- Blue-green deployment strategy
- Rollback procedures for failed deployments
- Canary deployment for risk mitigation

## Future Enhancements

### Phase 2 Features
1. **Advanced Search**: Elasticsearch integration for full-text search
2. **Real-time Updates**: WebSocket connections for live notifications
3. **Mobile Applications**: React Native or native iOS/Android apps
4. **Integration Hub**: Webhooks and third-party app marketplace
5. **Advanced Reporting**: Built-in reporting engine with export capabilities
6. **Agile Boards**: Scrum and Kanban board views
7. **Time Tracking**: Work logging and timesheet functionality
8. **Custom Fields**: Extensible issue types with custom fields
9. **Automation Rules**: Trigger-based automation (similar to Jira Automation)
10. **Audit Trail**: Comprehensive change history for all entities

### Technical Improvements
1. **Service Mesh**: Istio or Linkerd for advanced traffic management
2. **Event Streaming**: Apache Kafka for high-volume event processing
3. **GraphQL API**: Alternative to REST for flexible data fetching
4. **Serverless Functions**: AWS Lambda or Azure Functions for specific tasks
5. **Machine Learning**: Issue categorization and priority prediction
12. **Multi-tenancy**: Support for multiple organizations/tenants
13. **Advanced Analytics**: Dashboard and metrics platform
14. **Performance Optimization**: Caching layers and database optimization
15. **Security Enhancements**: Advanced threat detection and prevention

This Low-Level Design provides a comprehensive blueprint for implementing the Defect Management Platform microservices. Each service is designed to be independently deployable, scalable, and maintainable while adhering to the principles of microservices architecture.

The design emphasizes loose coupling, high cohesion, clear interfaces, and robust error handling. It incorporates industry best practices for security, reliability, observability, and performance.

Development teams can use this document as a reference for implementing each service, ensuring consistency across the platform while allowing for service-specific optimizations where needed.