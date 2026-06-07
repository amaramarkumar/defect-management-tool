import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editProjectId, setEditProjectId] = useState<number | null>(null);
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

  const createProject = async (projectData: {
    key: string;
    name: string;
    description: string;
    leadId: number;
  }) => {
    try {
      await api.post('/api/projects', projectData);
      setOpenCreateDialog(false);
      queryClient.invalidateQueries(['projects']);
    } catch (err) {
      setError('Failed to create project');
      console.error(err);
    }
  };

  const updateProject = async (id: number, projectData: {
    key: string;
    name: string;
    description: string;
    leadId: number;
  }) => {
    try {
      await api.put(`/api/projects/${id}`, projectData);
      setOpenEditDialog(false);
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

  const handleOpenCreateDialog = () => {
    setOpenCreateDialog(true);
    // Reset form
    setEditProjectData({
      key: '',
      name: '',
      description: '',
      leadId: 0,
    });
  };

  const handleOpenEditDialog = (project: any) => {
    setEditProjectId(project.id);
    setEditProjectData({
      key: project.key,
      name: project.name,
      description: project.description,
      leadId: project.leadId,
    });
    setOpenEditDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenCreateDialog(false);
    setOpenEditDialog(false);
    setEditProjectId(null);
  };

  // Fetch projects on initial load
  React.useEffect(() => {
    fetchProjects();
  }, []);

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
        <Typography variant="h4">Projects</Typography>
        <Button variant="contained" color="primary" onClick={handleOpenCreateDialog}>
          Create Project
        </Button>
      </Box>

      {error && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Key</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Lead ID</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects.map((project: any) => (
              <TableRow key={project.id}>
                <TableCell>{project.key}</TableCell>
                <TableCell>{project.name}</TableCell>
                <TableCell>{project.description}</TableCell>
                <TableCell>{project.leadId}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenEditDialog(project)}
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
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Project Dialog */}
      <Dialog open={openCreateDialog} onClose={handleCloseDialog}>
        <DialogTitle>Create Project</DialogTitle>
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
            onClick={() => createProject(editProjectData)}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={openEditDialog} onClose={handleCloseDialog}>
        <DialogTitle>Edit Project</DialogTitle>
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
            onClick={() => updateProject(editProjectId!, editProjectData)}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProjectsPage;