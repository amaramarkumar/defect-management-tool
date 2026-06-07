import React from 'react';
import { AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
  };

  return (
    <AppBar position="fixed">
      <Toolbar>
        <Typography variant="h6" component={<Link to="/" />} sx={{ textDecoration: 'none', color: 'inherit', flexGrow: 1 }}>
          Defect Management
        </Typography>
        <Button color="inherit" component={<Link to="/projects" />} >
          Projects
        </Button>
        <Button color="inherit" component={<Link to="/issues" />} >
          Issues
        </Button>
        {user ? (
          <>
            <Button color="inherit" component={<Link to="/profile" />} >
              Profile
            </Button>
            <IconButton
              aria-label="account of current user"
              aria-controls="menu-appbar"
               aria-haspopup="true"
              onClick={handleProfileClick}
              color="inherit"
            >
              <AccountCircleIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={handleClose} component={<Link to="/profile" }>My Profile</MenuItem>
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>
          </>
        ) : (
          <>
            <Button color="inherit" component={<Link to="/login" />} >
              Login
            </Button>
            <Button color="inherit" component={<Link to="/register" variant="contained" }>
              Register
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;