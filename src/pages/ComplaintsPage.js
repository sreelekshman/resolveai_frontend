import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Fab,
  Divider
} from '@mui/material';
import {
  ArrowBack,
  Add as AddIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [dialogMode, setDialogMode] = useState('view'); // 'view', 'edit', 'create'
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: ''
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const navigate = useNavigate();

  const categories = [
    'academic', 'facilities', 'hostel', 'transport', 'food', 'other'
  ]

  const departments = [
    'academic', 'administration', 'hostel', 'technical', 'canteen', 'security', 'management', 'emergency', 'housekeeping', 'other'
  ];

  const academic_departments = [ "additional_languages", "animation", "cinema_and_television", "design", "economics", "english", "journalism", "social_work", "sociology", "aquaculture", "botany", "environmental_studies", "chemistry", "computer_science", "mathematics", "physics", "psychology", "zoology", "commerce", "management", "physical_education" ]

  const priorities = ['low', 'medium', 'high', 'urgent'];
  const statuses = ['pending', 'in-progress', 'resolved', 'closed'];

  useEffect(() => {
    initializePage();
  }, []);

  const initializePage = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        await fetchComplaints(parsedUser);
      }
    } catch (error) {
      console.error('Initialization failed:', error);
      setError('Failed to initialize page');
    } finally {
      setLoading(false);
    }
  };

  const fetchComplaints = async (userData) => {
    try {
      const token = localStorage.getItem('token');
      let endpoint = 'http://localhost:5000/api/complaints';
      
      // If user is staff, get complaints for their department
      console.log('Fetching complaints for user:', userData);
    //   if (userData.role === 'staff') {
    //     endpoint += `/department/${userData.department}`;
    //   } else {
    //     // If user is student, get their own complaints
    //     endpoint += '/my-complaints';
    //   }

      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setComplaints(response.data);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
      setError('Failed to fetch complaints');
    }
  };

  const handleCreateComplaint = async () => {
    setUpdateLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/complaints',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setComplaints(prev => [response.data, ...prev]);
      setOpenDialog(false);
      resetForm();
    } catch (error) {
      console.error('Failed to create complaint:', error);
      setError('Failed to create complaint');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleUpdateComplaint = async () => {
  setUpdateLoading(true);
  try {
    const token = localStorage.getItem('token');
    
    // Use the correct endpoint for status updates
    const response = await axios.post(
        `http://localhost:5000/api/complaints/status/${selectedComplaint._id}`,
        {
          status: formData.status,
          resolutionNote: formData.resolutionNote
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setComplaints(prev => 
        prev.map(complaint => 
          complaint._id === selectedComplaint._id ? response.data : complaint
        )
      );
      setOpenDialog(false);
      resetForm();
    } catch (error) {
      console.error('Failed to update complaint:', error);
      setError(error?.response?.data?.error || 'Failed to update complaint');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleForwardComplaint = async () => {
    if (!formData.department) {
      setError('Please select a department to forward the complaint to.');
      return;
    }
    
    setUpdateLoading(true);
    try {
      const token = localStorage.getItem('token');
      const forwardData = {
        department: formData.department,
        academic_department: formData.department === "academic" ? formData.academic_department : null
      };
      
      const response = await axios.patch(
        `http://localhost:5000/api/complaints/${selectedComplaint._id}/forward`,
        forwardData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setComplaints(prev =>
        prev.map(complaint =>
          complaint._id === selectedComplaint._id ? response.data : complaint
        )
      );
      setOpenDialog(false);
      resetForm();
    }
    catch (error) {
      console.error('Failed to forward complaint:', error);
      setError(error?.response?.data?.message || 'Failed to forward complaint. Please check if the backend server is running.');
    } finally {
      setUpdateLoading(false);
    }
  }

  const handleDeleteComplaint = async (complaintId) => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/complaints/${complaintId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setComplaints(prev => prev.filter(complaint => complaint._id !== complaintId));
    } catch (error) {
      console.error('Failed to delete complaint:', error);
      setError('Failed to delete complaint');
    }
  };

  const openCreateDialog = () => {
    setDialogMode('create');
    resetForm();
    setOpenDialog(true);
  };

  const openViewDialog = (complaint) => {
    setDialogMode('view');
    setSelectedComplaint(complaint);
    setFormData({
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      department: complaint.department,
      academic_department: complaint.academic_department,
      priority: complaint.priority,
      status: complaint.status,
      assignedTo: complaint.assignedTo?._id || ''
    });
    setOpenDialog(true);
  };

  const openEditDialog = (complaint) => {
    setDialogMode('edit');
    setSelectedComplaint(complaint);
    setFormData({
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      department: complaint.department,
      academic_department: complaint.academic_department,
      priority: complaint.priority,
      status: complaint.status,
      assignedTo: complaint.assignedTo?._id || ''
    });
    setOpenDialog(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      priority: '',
      status: 'Pending',
      assignedTo: ''
    });
    setSelectedComplaint(null);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'warning',
      'In Progress': 'info',
      'Resolved': 'success',
      'Closed': 'default',
      'Rejected': 'error'
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'success',
      'Medium': 'warning',
      'High': 'error',
      'Critical': 'error'
    };
    return colors[priority] || 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <IconButton color="inherit" onClick={() => navigate('/dashboard')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {user?.role === 'student' ? 'My Complaints' : 'Complaints'}
          </Typography>
          <Typography variant="body2">
            {user?.name} ({user?.role})
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            {user?.role === 'staff' 
              ? `${user.department} My Complaints` 
              : 'Complaints'
            }
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Total: {complaints.length}
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {complaints.length === 0 ? (
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" color="text.secondary">
                    No complaints found
                  </Typography>
                  {user?.role === 'student' && (
                    <Button 
                      variant="contained" 
                      onClick={openCreateDialog}
                      sx={{ mt: 2 }}
                    >
                      Submit Your First Complaint
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ) : (
            complaints.map((complaint) => (
              <Grid item xs={12} md={6} lg={4} key={`complaint-${complaint._id}`}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    cursor: 'pointer',
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.2s ease-in-out'
                  }}
                  onClick={() => openViewDialog(complaint)}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip 
                        label={complaint.status} 
                        color={getStatusColor(complaint.status)}
                        size="small"
                      />
                      <Chip 
                        label={complaint.priority} 
                        color={getPriorityColor(complaint.priority)}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                    
                    <Typography variant="h6" gutterBottom noWrap>
                      {complaint.title}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {complaint.category}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {complaint.department && `Department: ${complaint.department}`}
                      {complaint.academic_department && ` | Academic Dept: ${complaint.academic_department}`}
                    </Typography>
                    
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        mb: 2
                      }}
                    >
                      {complaint.description}
                    </Typography>

                    {(user?.role === 'staff' || user?.role === 'admin') && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Submitted by: {complaint.submittedBy?.name || 'Unknown'}
                      </Typography>
                    )}
                    
                    <Divider sx={{ my: 1 }} />
                    
                    <Typography variant="caption" color="text.secondary">
                      Created: {new Date(complaint.createdAt).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Container>

      {/* Floating Action Button for Students */}
      {user?.role === 'student' && (
        <Fab 
          color="primary" 
          aria-label="add complaint"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={openCreateDialog}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Dialog for Create/Edit/View */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {dialogMode === 'create' && 'Submit New Complaint'}
          {dialogMode === 'edit' && 'Edit Complaint'}
          {dialogMode === 'view' && 'Complaint Details'}
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {dialogMode === 'create' || dialogMode === 'edit' ? (
              <>
                <TextField
                  label="Title"
                  fullWidth
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  disabled={dialogMode === 'view'}
                  required
                />
                
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  disabled={dialogMode === 'view'}
                  required
                />
                
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    disabled={dialogMode === 'view'}
                    required
                  >
                    {categories.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.department || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                    disabled={dialogMode === 'view'}
                  >
                    {departments.map(dept => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {formData.department === 'academic' && (
                  <FormControl fullWidth>
                    <InputLabel>Academic Department</InputLabel>
                    <Select
                      value={formData.academic_department || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, academic_department: e.target.value }))}
                      disabled={dialogMode === 'view'}
                    >
                      {academic_departments.map(dept => (
                        <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
                
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={formData.priority}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                    disabled={dialogMode === 'view'}
                  >
                    {priorities.map(priority => (
                      <MenuItem key={priority} value={priority}>{priority}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                {(dialogMode === 'edit' && (user?.role === 'staff' || user?.role === 'admin')) && (
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formData.status}
                      onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    >
                      {statuses.map(status => (
                        <MenuItem key={status} value={status}>{status}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </>
            ) : (
              // View mode - display complaint details
              selectedComplaint && (
                <Box>
                  <Typography variant="h5" gutterBottom>
                    {selectedComplaint.title}
                  </Typography>
                  
                  {(user?.role === 'staff' || user?.role === 'admin') && (
                    <Typography variant="h6" color="primary" gutterBottom>
                      Submitted by: {selectedComplaint.submittedBy?.name || 'Unknown'}
                    </Typography>
                  )}
                  
                  <Typography variant="body1" sx={{ mb: 3 }}>
                    {selectedComplaint.description}
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Category:</Typography>
                      <Typography variant="body2">{selectedComplaint.category}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Priority:</Typography>
                      <Chip 
                        label={selectedComplaint.priority} 
                        color={getPriorityColor(selectedComplaint.priority)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Status:</Typography>
                      <Chip 
                        label={selectedComplaint.status} 
                        color={getStatusColor(selectedComplaint.status)}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Department:</Typography>
                      <Typography variant="body2">{selectedComplaint.department || 'N/A'}</Typography>
                    </Grid>
                    {selectedComplaint.academic_department && (
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" color="text.secondary">Academic Department:</Typography>
                        <Typography variant="body2">{selectedComplaint.academic_department}</Typography>
                      </Grid>
                    )}
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Created:</Typography>
                      <Typography variant="body2">{new Date(selectedComplaint.createdAt).toLocaleString()}</Typography>
                    </Grid>
                    {selectedComplaint.updatedAt !== selectedComplaint.createdAt && (
                      <Grid item xs={6}>
                        <Typography variant="subtitle2" color="text.secondary">Updated:</Typography>
                        <Typography variant="body2">{new Date(selectedComplaint.updatedAt).toLocaleString()}</Typography>
                      </Grid>
                    )}
                    {selectedComplaint.resolutionNote && (
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" color="text.secondary">Resolution:</Typography>
                        <Typography variant="body2">{selectedComplaint.resolutionNote}</Typography>
                      </Grid>
                    )}
                  </Grid>

                  {/* Action buttons for staff/admin */}
                  {(user?.role === 'staff' || user?.role === 'admin') && (
                    <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <FormControl size="small" sx={{ minWidth: 200 }}>
                        <InputLabel>Forward to Department</InputLabel>
                        <Select
                          value={formData.department || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value, academic_department: '' }))}
                        >
                          {departments.map(dept => (
                            <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      {formData.department === 'academic' && (
                        <FormControl size="small" sx={{ minWidth: 200 }}>
                          <InputLabel>Academic Department</InputLabel>
                          <Select
                            value={formData.academic_department || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, academic_department: e.target.value }))}
                          >
                            {academic_departments.map(dept => (
                              <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}

                      <Button 
                        variant="outlined" 
                        onClick={handleForwardComplaint}
                        disabled={updateLoading || !formData.department}
                        sx={{ alignSelf: 'flex-start' }}
                      >
                        {updateLoading ? <CircularProgress size={20} /> : 'Forward Complaint'}
                      </Button>

                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel>Change Status</InputLabel>
                        <Select
                          value={formData.status}
                          onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                        >
                          {statuses.map(status => (
                            <MenuItem key={status} value={status}>{status}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      {formData.status === 'resolved' && (
                        <TextField
                          label="Resolution Details"
                          fullWidth
                          multiline
                          rows={3}
                          value={formData.resolutionNote || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, resolutionNote: e.target.value }))}
                          placeholder="Enter resolution details..."
                        />
                      )}

                      <Button 
                        variant="contained" 
                        onClick={handleUpdateComplaint}
                        disabled={updateLoading}
                        sx={{ alignSelf: 'flex-start' }}
                      >
                        {updateLoading ? <CircularProgress size={20} /> : 'Update Complaint'}
                      </Button>
                    </Box>
                  )}
                </Box>
              )
            )}
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>
            {dialogMode === 'view' ? 'Close' : 'Cancel'}
          </Button>
          {dialogMode === 'create' && (
            <Button 
              onClick={handleCreateComplaint}
              variant="contained"
              disabled={updateLoading || !formData.title || !formData.description || !formData.category}
            >
              {updateLoading ? <CircularProgress size={20} /> : 'Submit'}
            </Button>
          )}
          {dialogMode === 'edit' && (
            <Button 
              onClick={handleUpdateComplaint}
              variant="contained"
              disabled={updateLoading}
            >
              {updateLoading ? <CircularProgress size={20} /> : 'Update'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ComplaintsPage;