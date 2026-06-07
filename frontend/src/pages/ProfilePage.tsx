import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField, Typography, Avatar } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editData, setEditData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
  }>({
    firstName: '',
    lastName: '',
    email: '',
  });

  const fetchProfile = async () => {
    try {
      // In a real app, we would have an endpoint like /api/users/me
      // For now, we'll fetch by the user ID from auth context
      const response = await api.get(`/api/users/${user.id}`);
      setProfileData(response.data);
    } catch (err) {
      setError('Failed to load profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData: any) => {
    try {
      await api.put(`/api/users/${user.id}`, profileData);
      setOpenEditDialog(false);
      // Update the auth context user data
      // In a real app, we would update the user in context
      queryClient.invalidateQueries(['profile']);
    } catch (err) {
      setError('Failed to update profile');
      console.error(err);
    }
  };

  const handleOpenEditDialog = () => {
    if (profileData) {
      setEditData({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
      });
      setOpenEditDialog(true);
    }
  };

  const handleCloseDialog = () => {
    setOpenEditDialog(false);
  };

  // Fetch profile on initial load
  React.useEffect(() => {
    fetchProfile();
  }, [queryClient]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (!profileData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Typography>Profile not found</Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ pt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Profile</Typography>
        <Button variant="outlined" color="primary" onClick={handleOpenEditDialog}>
          Edit Profile
        </Button>
      </Box>

      {error && (
        <Box sx={{ mb: 2 }}>
          <Typography color="error">{error}</Typography>
        </Box>
      )}

      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Avatar sx={{ width: 120, height: 120 }} >
          {profileData.username?.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h5" gutterBottom>
          {profileData.username}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {profileData.email}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {profileData.firstName} {profileData.lastName}
        </Typography>
      </Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Account Information
        </Typography>
        <TableContainer>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>Username</TableCell>
                <TableCell>{profileData.username}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell>{profileData.email}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>First Name</TableCell>
                <TableCell>{profileData.firstName}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>Last Name</TableCell>
                <TableCell>{profileData.lastName}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>Created At</TableCell>
                <TableCell>{new Date(profileData.createdDate).toLocaleString()}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ width: '30%', fontWeight: 'bold' }}>Updated At</TableCell>
                <TableCell>{profileData.updatedDate ? new Date(profileData.updatedDate).toLocaleString() : 'Never'}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Edit Profile Dialog */}
      <Dialog open={openEditDialog} onClose={handleCloseDialog}>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <TextField
            label="First Name"
            value={editData.firstName}
            onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
            fullWidth
          />
          <TextField
            label="Last Name"
            value={editData.lastName}
            onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
            fullWidth
          />
          <TextField
            label="Email"
            value={editData.email}
            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
            fullWidth
            type="email"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => updateProfile(editData)}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage;