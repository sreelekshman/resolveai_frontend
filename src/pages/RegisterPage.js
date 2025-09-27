import React, { useState } from 'react';
import {
  Avatar,
  Button,
  TextField,
  Link,
  Grid,
  Box,
  Typography,
  Container,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    department: '',
    studentId: '',
    staffId: '',
    phoneNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const departments = [
    'Administration',
    'Hostel',
    'Technical',
    'Canteen',
    'Security',
    'Management',
    'Emergency',
    'Housekeeping',
    'Additional Languages',
    'Animation',
    'Cinema and Television',
    'Design',
    'Economics',
    'English',
    'Journalism',
    'Social Work',
    'Sociology',
    'Aquaculture',
    'Botany',
    'Environmental Studies',
    'Chemistry',
    'Computer Science',
    'Mathematics',
    'Physics',
    'Psychology',
    'Zoology',
    'Commerce',
    'Management',
    'Physical Education'
  ];

  const roles = [
    { value: 'student', label: 'Student' },
    { value: 'staff', label: 'Staff/Faculty' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      setError('Name is required');
      return false;
    }
    
    if (!form.email.trim()) {
      setError('Email is required');
      return false;
    }
    
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    if (!form.password) {
      setError('Password is required');
      return false;
    }
    
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    
    if (!form.role) {
      setError('Please select a role');
      return false;
    }
    
    if (!form.department) {
      setError('Please select a department');
      return false;
    }
    
    if (form.role === 'student' && !form.studentId.trim()) {
      setError('Student ID is required');
      return false;
    }
    
    if (form.role === 'staff' && !form.staffId.trim()) {
      setError('Staff ID is required');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const registrationData = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        department: form.department.toLowerCase(),
        phoneNumber: form.phoneNumber.trim()
      };
      
      // Add role-specific ID
      if (form.role === 'student') {
        registrationData.studentId = form.studentId.trim();
      } else {
        registrationData.staffId = form.staffId.trim();
      }
      
      const response = await axios.post(
        'http://localhost:5000/api/auth/register',
        registrationData,
        { headers: { 'Content-Type': 'application/json' } }
      );
      
      setSuccess('Registration successful! You can now login with your credentials.');
      
      // Clear form
      setForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        department: '',
        studentId: '',
        staffId: '',
        phoneNumber: ''
      });
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (err) {
      console.error('Registration error:', err);
      setError(
        err?.response?.data?.error || 
        err?.response?.data?.message || 
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 4,
          marginBottom: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Card sx={{ width: '100%', boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
                <PersonAddIcon />
              </Avatar>
              <Typography component="h1" variant="h4">
                Join ResolveAI
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Create your account to start managing complaints
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit}>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Full Name"
                    name="name"
                    required
                    fullWidth
                    autoFocus
                    value={form.name}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Enter your full name"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    fullWidth
                    value={form.email}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Enter your email address"
                    autoComplete="email"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Password"
                    name="password"
                    type="password"
                    required
                    fullWidth
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    required
                    fullWidth
                    value={form.confirmPassword}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Role</InputLabel>
                    <Select
                      name="role"
                      value={form.role}
                      onChange={handleChange}
                      disabled={loading}
                      label="Role"
                    >
                      {roles.map((role) => (
                        <MenuItem key={role.value} value={role.value}>
                          {role.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Department</InputLabel>
                    <Select
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      disabled={loading}
                      label="Department"
                    >
                      {departments.map((dept) => (
                        <MenuItem key={dept} value={dept}>
                          {dept}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {form.role === 'student' && (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Student ID"
                      name="studentId"
                      required
                      fullWidth
                      value={form.studentId}
                      onChange={handleChange}
                      disabled={loading}
                      placeholder="e.g., ST2023001"
                    />
                  </Grid>
                )}

                {form.role === 'staff' && (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Staff ID"
                      name="staffId"
                      required
                      fullWidth
                      value={form.staffId}
                      onChange={handleChange}
                      disabled={loading}
                      placeholder="e.g., EMP2023001"
                    />
                  </Grid>
                )}

                <Grid item xs={12} sm={form.role ? 6 : 12}>
                  <TextField
                    label="Phone Number (Optional)"
                    name="phoneNumber"
                    fullWidth
                    value={form.phoneNumber}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Enter your phone number"
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3, mb: 2, py: 1.5 }}
                disabled={loading}
                startIcon={loading ? <CircularProgress color="inherit" size={18} /> : null}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <Grid container justifyContent="center">
                <Grid item>
                  <Link 
                    component="button"
                    type="button"
                    variant="body2"
                    onClick={() => navigate('/login')}
                    sx={{ textDecoration: 'none' }}
                  >
                    Already have an account? Sign in
                  </Link>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default RegisterPage;