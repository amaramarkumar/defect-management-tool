import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { Box, Button, Chip, CircularProgress, Container, Grid, Paper, Stack, Typography } from '@mui/material';
import { BarChart, PieChart } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [projects, setProjects] = useState<any[]>([]);
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, we would have endpoints for dashboard statistics
        // For now, we'll simulate with some dummy data or call actual endpoints
        const projectsResponse = await api.get('/api/projects');
        setProjects(projectsResponse.data);

        const issuesResponse = await api.get('/api/issues');
        setIssues(issuesResponse.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [queryClient]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  // Calculate statistics
  const totalProjects = projects.length;
  const totalIssues = issues.length;
  const openIssues = issues.filter(issue => issue.status === 'OPEN').length;
  const inProgressIssues = issues.filter(issue => issue.status === 'IN_PROGRESS').length;
  const resolvedIssues = issues.filter(issue => issue.status === 'RESOLVED' || issue.status === 'CLOSED').length;

  // Issues by status for pie chart
  const statusCounts = issues.reduce((acc: any, issue: any) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {});

  // Issues by priority for bar chart
  const priorityCounts = issues.reduce((acc: any, issue: any) => {
    acc[issue.priority] = (acc[issue.priority] || 0) + 1;
    return acc;
  }, {});

  return (
    <Container sx={{ pt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }} elevation={3}>
            <Typography variant="body2" color="text.secondary">
              Total Projects
            </Typography>
            <Typography variant="h4">{totalProjects}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }} elevation={3}>
            <Typography variant="body2" color="text.secondary">
              Total Issues
            </Typography>
            <Typography variant="h4">{totalIssues}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }} elevation={3}>
            <Typography variant="body2" color="text.secondary">
              Open Issues
            </Typography>
            <Typography variant="h4" color="error.main">
              {openIssues}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Paper sx={{ p: 3, textAlign: 'center' }} elevation={3}>
            <Typography variant="body2" color="text.secondary">
              Resolved Issues
            </Typography>
            <Typography variant="h4" color="success.main">
              {resolvedIssues}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <Paper sx={{ p: 3 }} elevation={3}>
            <Typography variant="h6" gutterBottom>
              Issues by Status
            </Typography>
            <Box sx={{ height: 300 }}>
              <PieChart
                width={400}
                height={300}
                data={Object.keys(statusCounts).map(status => ({
                  name: status,
                  value: statusCounts[status],
                }))}
              >
                {/* Pie chart will be implemented with Recharts */}
                {/* For now, we'll show a placeholder */}
                <div>Pie Chart Placeholder</div>
              </PieChart>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Paper sx={{ p: 3 }} elevation={3}>
            <Typography variant="h6" gutterBottom>
              Issues by Priority
            </Typography>
            <Box sx={{ height: 300 }}>
              <BarChart
                width={400}
                height={300}
                data={Object.keys(priorityCounts).map(priority => ({
                  priority,
                  count: priorityCounts[priority],
                }))}
              >
                {/* Bar chart placeholder */}
                <div>Bar Chart Placeholder</div>
              </BarChart>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Box mt={4}>
        <Typography variant="h6" gutterBottom>
          Recent Activity
        </Typography>
        <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
          {issues.slice(0, 5).map((issue: any) => (
            <Paper key={issue.id} sx={{ p: 2, mb: 1 }} elevation={1}>
              <Grid container spacing={2}>
                <Grid item xs={8}>
                  <Typography variant="body1" component="a" href={`/issues/${issue.id}`}>
                    {issue.key}: {issue.summary}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {issue.description?.substring(0, 100)}{issue.description?.length > 100 ? '...' : ''}
                  </Typography>
                </Grid>
                <Grid item xs={4} sx={{ textAlign: 'right' }}>
                  <Chip
                    label={issue.status}
                    size="small"
                    sx={{
                      backgroundColor:
                        issue.status === 'OPEN'
                          ? 'error.light'
                          : issue.status === 'IN_PROGRESS'
                          ? 'warning.light'
                          : issue.status === 'RESOLVED' || issue.status === 'CLOSED'
                          ? 'success.light'
                          : 'info.light',
                      color:
                        issue.status === 'OPEN'
                          ? 'error.dark'
                          : issue.status === 'IN_PROGRESS'
                          ? 'warning.dark'
                          : issue.status === 'RESOLVED' || issue.status === 'CLOSED'
                          ? 'success.dark'
                          : 'info.dark',
                    }}
                  />
                  <Chip
                    label={issue.priority}
                    size="small"
                    sx={{
                      marginLeft: 1,
                      backgroundColor:
                        issue.priority === 'CRITICAL' || issue.priority === 'BLOCKER'
                          => 'error.light'
                        : issue.priority === 'HIGH'
                        => 'warning.light'
                        : issue.priority === 'MEDIUM'
                        => 'info.light'
                        : 'success.light',
                      color:
                        issue.priority === 'CRITICAL' || issue.priority === 'BLOCKER'
                          => 'error.dark'
                        : issue.priority === 'HIGH'
                        => 'warning.dark'
                        : issue.priority === 'MEDIUM'
                        => 'info.dark'
                        : 'success.dark',
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          ))}
        </Box>
      </Box>
    </Container>
  );
};

export default DashboardPage;