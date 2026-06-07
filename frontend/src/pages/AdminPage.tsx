import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Avatar } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const AdminPage: React.FC = () => {
  const { user } = useAuth();
  // Check if user is admin (in a real app, we would check roles from auth context or user data)
  const isAdmin = user?.username === 'admin'; // Simplified check for demo

  if (!isAdmin) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Typography variant="h4" color="error">
          Access Denied: Admin privileges required
        </Typography>
      </Box>
    );
  }

  const queryClient = useQueryClient();
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'projects'>('users');
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [openProjectDialog, setOpenProjectDialog] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [editProjectId, setEditProjectId] = useState<number | null>(null);
  const [editUserData, setEditUserData] = useState<{
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    enabled: boolean;
  }>({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    enabled: true,
  });
  const [editProjectData, setEditProjectData] = useState<{
    key: string;
    name: string;
    description: string;
    leadId: number;
  }>({
    key: '',
    name: '',
    description: '',
    leadId: 0,
  });

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await api.get('/api/projects');
      setProjects(response.data);
    } catch (err) {
      setError('Failed to load projects');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: any) => {
    try {
      await api.post('/api/users', userData);
      setOpenUserDialog(false);
      queryClient.invalidateQueries(['users']);
    } catch (err) {
      setError('Failed to create user');
      console.error(err);
    }
  };

  const updateUser = async (id: number, userData: any) => {
    try {
      await api.put(`/api/users/${id}`, userData);
      setOpenUserDialog(false);
      queryClient.invalidateQueries(['users']);
    } catch (err) {
      setError('Failed to update user');
      console.error(err);
    }
  };

  const deleteUser = async (id: number) => {
    try {
      await api.delete(`/api/users/${id}`);
      queryClient.invalidateQueries(['users']);
    } catch (err) {
      setError('Failed to delete user');
      console.error(err);
    }
  };

  const createProject = async (projectData: any) => {
    try {
      await api.post('/api/projects', projectData);
      setOpenProjectDialog(false);
      queryClient.invalidateQueries(['projects']);
    } catch (err) {
      setError('Failed to create project');
      console.error(err);
    }
  };

  const updateProject = async (id: number, projectData: any) => {
    try {
      await api.put(`/api/projects/${id}`, projectData);
      setOpenProjectDialog(false);
      queryClient.invalidateQueries(['projects']);
    } catch (err) {
      setError('Failed to update project');
      console.error(err);
    }
  };

  const deleteProject = async (id: number) => {
    try {
      await api.delete(`/api/projects/${id}`);
      queryClient.invalidateQueries(['projects']);
    } catch (err) {
      setError('Failed to delete project');
      console.error(err);
    }
  };

  const handleOpenUserDialog = () => {
    setOpenUserDialog(true);
    // Reset form
    setEditUserData({
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      enabled: true,
    });
  };

  const handleOpenEditUserDialog = (userData: any) => {
    setEditUserId(userData.id);
    setEditUserData({
      username: userData.username,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      enabled: userData.enabled,
    });
    setOpenUserDialog(true);
  };

  const handleOpenProjectDialog = () => {
    setOpenProjectDialog(true);
    // Reset form
    setEditProjectData({
      key: '',
      name: '',
      description: '',
      leadId: 0,
    });
  };

  const handleOpenEditProjectDialog = (projectData: any) => {
    setEditProjectId(projectData.id);
    setEditProjectData({
      key: projectData.key,
      name: projectData.name,
      description: projectData.description,
      leadId: projectData.leadId,
    });
    setOpenProjectDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenUserDialog(false);
    setOpenProjectDialog(false);
    setEditUserId(null);
    setEditProjectId(null);
  };

  // Fetch data on initial load
  React.useEffect(() => {
    fetchUsers();
    fetchProjects();
  }, [queryClient]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Container sx={{ pt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Admin Panel</Typography>
        <Box sx={{ display: 'flex' }}>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            onClick={() => setActiveTab('users')}
            sx={{ mb: 0, borderColor: activeTab === 'users' ? 'primary.main' : 'grey.light' }}
          >
            Users
          </Button>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            onClick={() => setActiveTab('projects')}
            sx={{ mb: 0, borderColor: activeTab === 'projects' ? 'primary.main' : 'grey.light' }}
          >
            Projects
          </Button>
          {activeTab === 'users' && (
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={handleOpenUserDialog}
            >
              Add User
            </Button>
          )}
          {activeTab === 'projects' && (
            <Button
              variant="contained"
              color="success"
              size="small"
              onClick={handleOpenProjectDialog}
            >
              Add Project
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      {activeTab === 'users' ? (
        <Box>
          <Typography variant="h6" gutterBottom>
            Users ({users.length})
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Username</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>First Name</TableCell>
                  <TableCell>Last Name</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.firstName}</TableCell>
                    <TableCell>{user.lastName}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.enabled ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          backgroundColor: user.enabled ? 'success.light' : 'error.light',
                          color: user.enabled ? 'success.dark' : 'error.dark',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleOpenEditUserDialog(user)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => deleteUser(user.id)}
                        >
                          Delete
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box>
          <Typography variant="h6" gutterBottom>
            Projects ({projects.length})
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Key</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Lead</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {projects.map((project: any) => {
                  const leadUser = users.find((u: any) => u.id === project.leadId);
                  return (
                    <TableRow key={project.id}>
                      <TableCell>{project.key}</TableCell>
                      <TableCell>{project.name}</TableCell>
                      <TableCell>{project.description}</TableCell>
                      <TableCell>{leadUser ? leadUser.username : 'Unassigned'}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenEditProjectDialog(project)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => deleteProject(project.id)}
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
        </Box>
      )}

      {/* User Dialog */}
      <Dialog open={openUserDialog} onClose={handleCloseDialog}>
        {editUserId ? (
          <DialogTitle>Edit User</DialogTitle>
        ) : (
          <DialogTitle>Add User</DialogTitle>
        )}
        <DialogContent>
          <TextField
            label="Username"
            value={editUserData.username}
            onChange={(e) => setEditUserData({ ...editUserData, username: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Email"
            value={editUserData.email}
            onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
            fullWidth
            type="email"
            required
          />
          <TextField
            label="First Name"
            value={editUserData.firstName}
            onChange={(e) => setEditUserData({ ...editUserData, firstName: e.target.value })}
            fullWidth
          />
          <TextField
            label="Last Name"
            value={editUserData.lastName}
            onChange={(e) => setEditUserData({ ...editUserData, lastName: e.target.value })}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="enabled-label">Status</InputLabel>
            <Select
              labelId="enabled-label"
              label="Status"
              value={editUserData.enabled ? 'true' : 'false'}
              onChange={(e) => setEditUserData({ ...editUserData, enabled: e.target.value === 'true' })}
              fullWidth
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={editUserId ? () => updateUser(editUserId!, editUserData) : () => createUser(editUserData)}
          >
            {editUserId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Project Dialog */}
      <Dialog open={openProjectDialog} onClose={handleCloseDialog}>
        {editProjectId ? (
          <DialogTitle>Edit Project</DialogTitle>
        ) : (
          <DialogTitle>Add Project</DialogTitle>
        )}
        <DialogContent>
          <TextField
            label="Project Key"
            value={editProjectData.key}
            onChange={(e) => setEditProjectData({ ...editProjectData, key: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Project Name"
            value={editProjectData.name}
            onChange={(e) => setEditProjectData({ ...editProjectData, name: e.target.value })}
            fullWidth
            required
          />
          <TextField
            label="Description"
            value={editProjectData.description}
            onChange={(e) => setEditProjectData({ ...editProjectData, description: e.target.value })}
            fullWidth
            multiline
            rows={4}
          />
          <TextField
            label="Lead User ID"
            type="number"
            value={editProjectData.leadId}
            onChange={(e) => setEditProjectData({ ...editProjectData, leadId: parseInt(e.target.value) || 0 })}
            fullWidth
            inputProps={{ min: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={editProjectId ? () => updateProject(editProjectId!, editProjectData) : () => createProject(editProjectData)}
          >
            {editProjectId ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminPage;