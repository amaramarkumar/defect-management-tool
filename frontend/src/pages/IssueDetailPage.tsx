import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Divider, IconButton } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { addDays, format } from 'date-fns';
import CommentIcon from '@mui/icons-material/Comment';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HistoryIcon from '@mui/icons-material/History';

const IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const issueId = parseInt(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [issue, setIssue] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [issueTypes, setIssueTypes] = useState<any[]>([]);
  const [labels, setLabels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openAddCommentDialog, setOpenAddCommentDialog] = useState(false);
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
  const [commentText, setCommentText] = useState('');

  const fetchData = async () => {
    try {
      // Fetch issue details
      const issueResponse = await api.get(`/api/issues/${issueId}`);
      setIssue(issueResponse.data);

      // Fetch projects for dropdown
      const projectsResponse = await api.get('/api/projects');
      setProjects(projectsResponse.data);

      // Fetch users for assignee dropdown
      const usersResponse = await api.get('/api/users');
      setUsers(usersResponse.data);

      // Fetch issue types (hardcoded for now)
      setIssueTypes([
        { id: 1, name: 'Bug' },
        { id: 2, name: 'Task' },
        { id: 3, name: 'Story' },
        { id: 4, name: 'Epic' },
      ]);

      // Fetch labels (we don't have an endpoint yet, so hardcoded)
      setLabels([
        { id: 1, name: 'frontend', color: '#3b82f6' },
        { id: 2, name: 'backend', color: '#10b981' },
        { id: 3, name: 'database', color: '#f59e0b' },
        { id: 4, name: 'api', color: '#8b5cf6' },
        { id: 5, name: 'ui/ux', color: '#ec4899' },
      ]);
    } catch (err) {
      setError('Failed to load issue details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateIssue = async (issueData: any) => {
    try {
      await api.put(`/api/issues/${issueId}`, issueData);
      setOpenEditDialog(false);
      queryClient.invalidateQueries(['issues']);
      // Refetch the issue
      const issueResponse = await api.get(`/api/issues/${issueId}`);
      setIssue(issueResponse.data);
    } catch (err) {
      setError('Failed to update issue');
      console.error(err);
    }
  };

  const addComment = async () => {
    if (!commentText.trim()) return;
    try {
      await api.post(`/api/issues/${issueId}/comments`, {
        body: commentText,
      });
      setOpenAddCommentDialog(false);
      setCommentText('');
      // Refetch the issue to get updated comments
      const issueResponse = await api.get(`/api/issues/${issueId}`);
      setIssue(issueResponse.data);
    } catch (err) {
      setError('Failed to add comment');
      console.error(err);
    }
  };

  const handleOpenEditDialog = () => {
    if (issue) {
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
    }
  };

  const handleOpenAddCommentDialog = () => {
    setOpenAddCommentDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenEditDialog(false);
    setOpenAddCommentDialog(false);
    setCommentText('');
  };

  // Fetch data on initial load
  React.useEffect(() => {
    fetchData();
  }, [queryClient]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (!issue) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Typography>Issue not found</Typography>
      </Box>
    );
  }

  // Find related data for display
  const project = projects.find((p: any) => p.id === issue.projectId);
  const assignee = users.find((u: any) => u.id === issue.assigneeId);
  const issueType = issueTypes.find((t: any) => t.id === issue.issueTypeId);
  const issueLabels = labels.filter((label: any) =>
    // In a real app, we would have a junction table, but for now we'll just show all labels
    true
  );

  return (
    <Container sx={{ pt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Issue: {issue.key}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="primary"
            onClick={handleOpenEditDialog}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this issue?')) {
                // In a real app, we would call delete API
                navigate('/issues');
              }
            }}
          >
            Delete
          </Button>
        </Box>
      </Box>

      {error && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      {/* Issue Details */}
      <Paper sx={{ p: 3, mb: 3 }} elevation={3}>
        <Box sx={{ display: 'flex', gap: 4 }}>
          {/* Left Side - Main Info */}
          <Box sx={{ flex: 2 }}>
            <Typography variant="h5" gutterBottom>
              {issue.summary}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {issue.description}
            </Typography>

            <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Chip
                label={project?.key || 'No Project'}
                size="small"
                sx={{
                  backgroundColor: project ? 'primary.light' : 'grey.light',
                  color: project ? 'primary.dark' : 'grey.dark',
                }}
              />
              <Chip
                label={issueType?.name || 'No Type'}
                size="small"
                sx={{
                  backgroundColor: 'info.light',
                  color: 'info.dark',
                }}
              />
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
              {/* Labels */}
              {issueLabels.map((label: any) => (
                <Chip
                  key={label.id}
                  label={label.name}
                  size="small"
                  sx={{
                    backgroundColor: label.color,
                    color: '#fff',
                    fontWeight: 500,
                  }}
                />
              ))}
            </Box>

            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary">
                Assigned to: {assignee ? assignee.username : 'Unassigned'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Reported by: {issue.reporterName || 'Unknown'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created: {format(new Date(issue.createdDate), 'MMM d, yyyy HH:mm')}
              </Typography>
              {issue.updatedDate && (
                <Typography variant="body2" color="text.secondary">
                  Updated: {format(new Date(issue.updatedDate), 'MMM d, yyyy HH:mm')}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Right Side - Actions */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleOpenAddCommentDialog}
              sx={{ mb: 2 }}
            >
              <CommentIcon /> Add Comment
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                // In a real app, we would call the time tracking API
                alert('Time tracking feature coming soon');
              }}
              sx={{ mb: 2 }}
            >
              <AttachFileIcon /> Add Attachment
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                // In a real app, we would call the history API
                alert('History feature coming soon');
              }}
            >
              <HistoryIcon /> View History
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Tabs for Comments, Activity, etc. */}
      <Box sx={{ mb: 3 }}>
        <Button
          variant="text"
          size="small"
          sx={{ mr: 2 }}
        >
          Comments ({issue.comments?.length || 0})
        </Button>
        <Button
          variant="text"
          size="small"
          sx={{ mr: 2 }}
        >
          Activity
        </Button>
        <Button
          variant="text"
          size="small"
        >
          Work Log
        </Button>
        <Divider orientation="vertical" flexItem />
        <Button
          variant="text"
          size="small"
          onClick={() => navigate('/issues')}
        >
          Back to Issues
        </Button>
      </Box>

      {/* Comments Section */}
      <Paper sx={{ p: 3 }} elevation={3}>
        <Typography variant="h6" gutterBottom>
          Comments
        </Typography>
        {issue.comments && issue.comments.length > 0 ? (
          issue.comments.map((comment: any) => (
            <Box key={comment.id} sx={{ mb: 3, p: 2, border: 1, borderColor: 'grey.light' }}>
              <Box sx={{ display: 'flex', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {comment.authorName || 'Unknown'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                  {format(new Date(comment.createdDate), 'MMM d, yyyy HH:mm')}
                </Typography>
              </Box>
              <Typography variant="body1">
                {comment.body}
              </Typography>
            </Box>
          ))
        : (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            No comments yet
          </Typography>
        )}
      </Paper>

      {/* Add Comment Dialog */}
      <Dialog open={openAddCommentDialog} onClose={handleCloseDialog}>
        <DialogTitle>Add Comment</DialogTitle>
        <DialogContent>
          <TextField
            label="Comment"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            fullWidth
            multiline
            rows={4}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={addComment}
          >
            Add Comment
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
                  {issueTypes.map((type: any) => (
                    <MenuItem key={type.id} value={type.id}>
                      {type.name}
                    </MenuItem>
                  ))}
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
            onClick={() => updateIssue(editIssueData)}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default IssueDetailPage;