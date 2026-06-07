import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Autocomplete } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { addDays, format } from 'date-fns';

const IssuesPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [issues, setIssues] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editIssueId, setEditIssueId] = useState<number | null>(null);
  const [editIssueData, setEditIssueData] = useState<{
    key: string;
    projectId: number;
    summary: string;
    description: string;
    issueTypeId: number;
    assigneeId: number | null;
    priority: string;
    status: string;
  }>({
    key: '',
    projectId: 0,
    summary: '',
    description: '',
    issueTypeId: 0,
    assigneeId: null,
    priority: 'MEDIUM',
    status: 'OPEN',
  });

  // Filter states
  const [filters, setFilters] = useState({
    projectId: '',
    assigneeId: '',
    priority: '',
    status: '',
    search: '',
  });

  const fetchData = async () => {
    try {
      // Fetch projects for dropdown
      const projectsResponse = await api.get('/api/projects');
      setProjects(projectsResponse.data);

      // Fetch users for assignee dropdown
      const usersResponse = await api.get('/api/users');
      setUsers(usersResponse.data);

      // Fetch issues
      const issuesResponse = await api.get('/api/issues');
      setIssues(issuesResponse.data);
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createIssue = async (issueData: any) => {
    try {
      await api.post('/api/issues', issueData);
      setOpenCreateDialog(false);
      queryClient.invalidateQueries(['issues']);
    } catch (err) {
      setError('Failed to create issue');
      console.error(err);
    }
  };

  const updateIssue = async (id: number, issueData: any) => {
    try {
      await api.put(`/api/issues/${id}`, issueData);
      setOpenEditDialog(false);
      queryClient.invalidateQueries(['issues']);
    } catch (err) {
      setError('Failed to update issue');
      console.error(err);
    }
  };

  const deleteIssue = async (id: number) => {
    try {
      await api.delete(`/api/issues/${id}`);
      queryClient.invalidateQueries(['issues']);
    } catch (err) {
      setError('Failed to delete issue');
      console.error(err);
    }
  };

  const handleOpenCreateDialog = () => {
    setOpenCreateDialog(true);
    // Reset form
    setEditIssueData({
      key: '',
      projectId: 0,
      summary: '',
      description: '',
      issueTypeId: 0,
      assigneeId: null,
      priority: 'MEDIUM',
      status: 'OPEN',
    });
  };

  const handleOpenEditDialog = (issue: any) => {
    setEditIssueId(issue.id);
    setEditIssueData({
      key: issue.key,
      projectId: issue.projectId,
      summary: issue.summary,
      description: issue.description,
      issueTypeId: issue.issueTypeId,
      assigneeId: issue.assigneeId,
      priority: issue.priority,
      status: issue.status,
    });
    setOpenEditDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenCreateDialog(false);
    setOpenEditDialog(false);
    setEditIssueId(null);
  };

  // Fetch data on initial load
  React.useEffect(() => {
    fetchData();
  }, []);

  // Filtered issues
  const filteredIssues = issues.filter(issue => {
    if (filters.projectId && issue.projectId !== parseInt(filters.projectId)) return false;
    if (filters.assigneeId && issue.assigneeId !== parseInt(filters.assigneeId)) return false;
    if (filters.priority && issue.priority !== filters.priority) return false;
    if (filters.status && issue.status !== filters.status) return false;
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        issue.key.toLowerCase().includes(searchTerm) ||
        issue.summary.toLowerCase().includes(searchTerm) ||
        issue.description?.toLowerCase().includes(searchTerm)
      );
    }
    return true;
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Container sx={{ pt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4">Issues</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" color="primary" onClick={handleOpenCreateDialog}>
            Create Issue
          </Button>
        </Box>
      </Box>

      {error && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      {/* Filters */}
      <Box sx={{ mb: 3, p: 2, border: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel id="project-filter-label">Project</InputLabel>
              <Select
                labelId="project-filter-label"
                label="Project"
                value={filters.projectId}
                onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}
                fullWidth
              >
                <MenuItem value="">
                  All Projects
                </MenuItem>
                {projects.map((project: any) => (
                  <MenuItem key={project.id} value={project.id}>
                    {project.key} - {project.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel id="assignee-filter-label">Assignee</InputLabel>
              <Select
                labelId="assignee-filter-label"
                label="Assignee"
                value={filters.assigneeId}
                onChange={(e) => setFilters({ ...filters, assigneeId: e.target.value })}
                fullWidth
              >
                <MenuItem value="">
                  Unassigned
                </MenuItem>
                {users.map((user: any) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.username}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel id="priority-filter-label">Priority</InputLabel>
              <Select
                labelId="priority-filter-label"
                label="Priority"
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                fullWidth
              >
                <MenuItem value="">
                  All Priorities
                </MenuItem>
                <MenuItem value="LOW">Low</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
                <MenuItem value="CRITICAL">Critical</MenuItem>
                <MenuItem value="BLOCKER">Blocker</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                label="Status"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                fullWidth
              >
                <MenuItem value="">
                  All Statuses
                </MenuItem>
                <MenuItem value="OPEN">Open</MenuItem>
                <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                <MenuItem value="IN_REVIEW">In Review</MenuItem>
                <MenuItem value="TESTING">Testing</MenuItem>
                <MenuItem value="RESOLVED">Resolved</MenuItem>
                <MenuItem value="CLOSED">Closed</MenuItem>
                <MenuItem value="REOPENED">Reopened</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Search"
              placeholder="Search by key, summary, or description"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              fullWidth
            />
          </Grid>
        </Grid>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Key</TableCell>
              <TableCell>Summary</TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Assignee</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Updated</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredIssues.map((issue: any) => {
              const project = projects.find((p: any) => p.id === issue.projectId);
              const assignee = users.find((u: any) => u.id === issue.assigneeId);
              return (
                <TableRow key={issue.id}>
                  <TableCell component="a" href={`/issues/${issue.id}`}>
                    {issue.key}
                  </TableCell>
                  <TableCell>{issue.summary}</TableCell>
                  <TableCell>
                    {project ? (
                      <Chip label={project.key} size="small" />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {assignee ? (
                      <Chip label={assignee.username} size="small" />
                    ) : (
                      <Chip label="Unassigned" size="small" color="error.light" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={issue.priority}
                      size="small"
                      sx={{
                        backgroundColor:
                          issue.priority === 'CRITICAL' || issue.priority === 'BLOCKER'
                            ? 'error.light'
                            : issue.priority === 'HIGH'
                            ? 'warning.light'
                            : issue.priority === 'MEDIUM'
                            ? 'info.light'
                            : 'success.light',
                        color:
                          issue.priority === 'CRITICAL' || issue.priority === 'BLOCKER'
                            ? 'error.dark'
                            : issue.priority === 'HIGH'
                            ? 'warning.dark'
                            : issue.priority === 'MEDIUM'
                            ? 'info.dark'
                            : 'success.dark',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={issue.status}
                      size="small"
                      sx={{
                        backgroundColor:
                          issue.status === 'OPEN'
                            ? 'error.light'
                            : issue.status === 'IN_PROGRESS'
                            ? 'warning.light'
                            : issue.status === 'IN_REVIEW'
                            ? 'info.light'
                            : issue.status === 'TESTING'
                            ? 'info.light'
                            : issue.status === 'RESOLVED' || issue.status === 'CLOSED'
                            ? 'success.light'
                            : issue.status === 'REOPENED'
                            ? 'warning.light'
                            : 'grey.light',
                        color:
                          issue.status === 'OPEN'
                            ? 'error.dark'
                            : issue.status === 'IN_PROGRESS'
                            ? 'warning.dark'
                            : issue.status === 'IN_REVIEW'
                            ? 'info.dark'
                            : issue.status === 'TESTING'
                            ? 'info.dark'
                            : issue.status === 'RESOLVED' || issue.status === 'CLOSED'
                            ? 'success.dark'
                            : issue.status === 'REOPENED'
                            ? 'warning.dark'
                            : 'grey.dark',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {issue.updatedDate ? format(new Date(issue.updatedDate), 'MMM d, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleOpenEditDialog(issue)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => deleteIssue(issue.id)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Issue Dialog */}
      <Dialog open={openCreateDialog} onClose={handleCloseDialog} maxWidth="lg">
        <DialogTitle>Create Issue</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Issue Key"
            value={editIssueData.key}
            onChange={(e) => setEditIssueData({ ...editIssueData, key: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Summary"
            value={editIssueData.summary}
            onChange={(e) => setEditIssueData({ ...editIssueData, summary: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Description"
            value={editIssueData.description}
            onChange={(e) => setEditIssueData({ ...editIssueData, description: e.target.value })}
            fullWidth
            multiline
            rows={4}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="project-field-label">Project</InputLabel>
                <Select
                  labelId="project-field-label"
                  label="Project"
                  value={editIssueData.projectId}
                  onChange={(e) => setEditIssueData({ ...editIssueData, projectId: parseInt(e.target.value) })}
                  fullWidth
                >
                  {projects.map((project: any) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.key} - {project.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="issue-type-field-label">Issue Type</InputLabel>
                <Select
                  labelId="issue-type-field-label"
                  label="Issue Type"
                  value={editIssueData.issueTypeId}
                  onChange={(e) => setEditIssueData({ ...editIssueData, issueTypeId: parseInt(e.target.value) })}
                  fullWidth
                >
                  {/* We don't have issue types fetched yet, so we'll hardcode for now */}
                  <MenuItem value="1">Bug</MenuItem>
                  <MenuItem value="2">Task</MenuItem>
                  <MenuItem value="3">Story</MenuItem>
                  <MenuItem value="4">Epic</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="assignee-field-label">Assignee</InputLabel>
                <Select
                  labelId="assignee-field-label"
                  label="Assignee"
                  value={editIssueData.assigneeId || ''}
                  onChange={(e) => setEditIssueData({ ...editIssueData, assigneeId: e.target.value ? parseInt(e.target.value) : null })}
                  fullWidth
                >
                  <MenuItem value="">
                    Unassigned
                  </MenuItem>
                  {users.map((user: any) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.username}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="priority-field-label">Priority</InputLabel>
                <Select
                  labelId="priority-field-label"
                  label="Priority"
                  value={editIssueData.priority}
                  onChange={(e) => setEditIssueData({ ...editIssueData, priority: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                  <MenuItem value="BLOCKER">Blocker</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="status-field-label">Status</InputLabel>
                <Select
                  labelId="status-field-label"
                  label="Status"
                  value={editIssueData.status}
                  onChange={(e) => setEditIssueData({ ...editIssueData, status: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="OPEN">Open</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="IN_REVIEW">In Review</MenuItem>
                  <MenuItem value="TESTING">Testing</MenuItem>
                  <MenuItem value="RESOLVED">Resolved</MenuItem>
                  <MenuItem value="CLOSED">Closed</MenuItem>
                  <MenuItem value="REOPENED">Reopened</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => createIssue(editIssueData)}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Issue Dialog */}
      <Dialog open={openEditDialog} onClose={handleCloseDialog} maxWidth="lg">
        <DialogTitle>Edit Issue</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Issue Key"
            value={editIssueData.key}
            onChange={(e) => setEditIssueData({ ...editIssueData, key: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Summary"
            value={editIssueData.summary}
            onChange={(e) => setEditIssueData({ ...editIssueData, summary: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Description"
            value={editIssueData.description}
            onChange={(e) => setEditIssueData({ ...editIssueData, description: e.target.value })}
            fullWidth
            multiline
            rows={4}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="edit-project-field-label">Project</InputLabel>
                <Select
                  labelId="edit-project-field-label"
                  label="Project"
                  value={editIssueData.projectId}
                  onChange={(e) => setEditIssueData({ ...editIssueData, projectId: parseInt(e.target.value) })}
                  fullWidth
                >
                  {projects.map((project: any) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.key} - {project.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="edit-issue-type-field-label">Issue Type</InputLabel>
                <Select
                  labelId="edit-issue-type-field-label"
                  label="Issue Type"
                  value={editIssueData.issueTypeId}
                  onChange={(e) => setEditIssueData({ ...editIssueData, issueTypeId: parseInt(e.target.value) })}
                  fullWidth
                >
                  {/* We don't have issue types fetched yet, so we'll hardcode for now */}
                  <MenuItem value="1">Bug</MenuItem>
                  <MenuItem value="2">Task</MenuItem>
                  <MenuItem value="3">Story</MenuItem>
                  <MenuItem value="4">Epic</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="edit-assignee-field-label">Assignee</InputLabel>
                <Select
                  labelId="edit-assignee-field-label"
                  label="Assignee"
                  value={editIssueData.assigneeId || ''}
                  onChange={(e) => setEditIssueData({ ...editIssueData, assigneeId: e.target.value ? parseInt(e.target.value) : null })}
                  fullWidth
                >
                  <MenuItem value="">
                    Unassigned
                  </MenuItem>
                  {users.map((user: any) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.username}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="edit-priority-field-label">Priority</InputLabel>
                <Select
                  labelId="edit-priority-field-label"
                  label="Priority"
                  value={editIssueData.priority}
                  onChange={(e) => setEditIssueData({ ...editIssueData, priority: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                  <MenuItem value="BLOCKER">Blocker</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="edit-status-field-label">Status</InputLabel>
                <Select
                  labelId="edit-status-field-label"
                  label="Status"
                  value={editIssueData.status}
                  onChange={(e) => setEditIssueData({ ...editIssueData, status: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="OPEN">Open</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="IN_REVIEW">In Review</MenuItem>
                  <MenuItem value="TESTING">Testing</MenuItem>
                  <MenuItem value="RESOLVED">Resolved</MenuItem>
                  <MenuItem value="CLOSED">Closed</MenuItem>
                  <MenuItem value="REOPENED">Reopened</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => updateIssue(editIssueId!, editIssueData)}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default IssuesPage;