import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Container,
  AppBar,
  Toolbar,
  IconButton,
  Grid
} from '@mui/material';
import {
  Send as SendIcon,
  Clear as ClearIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Warning as WarningIcon
} from '@mui/icons-material';

const ComplaintChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendComplaint = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/complaints/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`

        },
        body: JSON.stringify({
          complaintText: inputText
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      try {
        const response = await fetch(`http://localhost:5000/api/complaints`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            title: data.processedComplaint.title,
            description: data.processedComplaint.desc,
            category: data.processedComplaint.category,
            department: data.processedComplaint.department,
            academic_department: data.processedComplaint.academic_department,
            priority: data.processedComplaint.priority,
            comments: data.processedComplaint.comments
          })
        });

        if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
        }
      } catch (err) {
        setError(err.message);
      }
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        data: data,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, botMessage]);
      setInputText('');
    } catch (err) {
      setError(err.message);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        text: `Error: ${err.message}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendComplaint();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'academic': 'primary',
      'facilities': 'secondary',
      'hostel': 'success',
      'transport': 'info',
      'food': 'warning',
      'other': 'error'
    };
    return colors[category] || 'default';
  };

  const getDepartmentColor = (department) => {
    const colors = {
      'academic': 'primary',
      'administration': 'secondary',
      'hostel': 'success',
      'technical': 'info',
      'canteen': 'warning',
      'security': 'error',
      'management': 'default',
      'emergency': 'default',
      'housekeeping': 'default',
      'other': 'default'
    };
    return colors[department] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'low': 'success',
      'medium': 'warning',
      'high': 'error',
      'urgent': 'error'
    };
    return colors[priority] || 'default';
  };

  const formatCategory = (category) => {
    const categoryMap = {
      'academic': '📚 Academic',
      'facilities': '🏢 Facilities',
      'hostel': '🏠 Hostel',
      'transport': '🛠️ Transport',
      'food': '🍽️ Food',
      'other': '📋 Other'
    };
    return categoryMap[category] || category;
  };

  const formatDepartment = (department) => {
    const departmentMap = {
      'academic': '📚 Academic',
      'administration': '🏢 Administration',
      'hostel': '🏠 Hostel',
      'technical': '🛠️ Technical',
      'canteen': '🍽️ Canteen',
      'security': '🔒 Security',
      'management': '🗂️ Management',
      'emergency': '🚑 Emergency',
      'housekeeping': '🧹 Housekeeping',
      'other': '📋 Other'
    };
    return departmentMap[department] || department;
  };

  const formatPriority = (priority) => {
    const priorityMap = {
      'low': '🟢 Low',
      'medium': '🟡 Medium',
      'high': '🟠 High',
      'urgent': '🔴 Urgent'
    };
    return priorityMap[priority] || priority;
  };

  return (
    <Container maxWidth="md" sx={{ height: '100vh', display: 'flex', flexDirection: 'column', p: 0 }}>
      {/* Header */}
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <BotIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Complaint Processing Assistant
          </Typography>
          <IconButton color="inherit" onClick={clearChat}>
            <ClearIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Messages Area */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'auto', 
        p: 2, 
        backgroundColor: 'grey.50',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {messages.length === 0 && (
          <Paper elevation={1} sx={{ p: 3, textAlign: 'center', mb: 2, backgroundColor: 'primary.light', color: 'primary.contrastText' }}>
            <BotIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Welcome! I'm here to help process your complaints.
            </Typography>
            <Typography variant="body2">
              Please describe your complaint and I'll analyze and categorize it for you.
            </Typography>
          </Paper>
        )}

        {messages.map((message) => (
          <Box key={message.id} sx={{ mb: 2 }}>
            {message.type === 'user' && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', gap: 1 }}>
                <Paper elevation={2} sx={{ 
                  p: 2, 
                  maxWidth: '70%', 
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  borderRadius: '18px 18px 4px 18px'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <PersonIcon sx={{ mr: 1, fontSize: 16 }} />
                    <Typography variant="subtitle2">You</Typography>
                  </Box>
                  <Typography variant="body1">{message.text}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mt: 1 }}>
                    {message.timestamp}
                  </Typography>
                </Paper>
              </Box>
            )}

            {message.type === 'bot' && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 1 }}>
                <Card elevation={2} sx={{ maxWidth: '85%', borderRadius: '18px 18px 18px 4px' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <BotIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="subtitle1" color="primary" fontWeight="bold">
                        Analysis Complete
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        📋 Title
                      </Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {message.data.processedComplaint.title}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        📝 Description
                      </Typography>
                      <Typography variant="body2">
                        {message.data.processedComplaint.desc}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          🏷️ Category
                        </Typography>
                        <Chip 
                          label={formatCategory(message.data.processedComplaint.category)}
                          color={getCategoryColor(message.data.processedComplaint.category)}
                          variant="outlined"
                          size="small"
                        />
                      </Grid>

                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          🏷️ Department
                        </Typography>
                        <Chip 
                          label={formatDepartment(message.data.processedComplaint.department)}
                          color={getDepartmentColor(message.data.processedComplaint.department)}
                          variant="outlined"
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                          ⚡ Priority
                        </Typography>
                        <Chip 
                          label={formatPriority(message.data.processedComplaint.priority)}
                          color={getPriorityColor(message.data.processedComplaint.priority)}
                          variant="filled"
                          size="small"
                        />
                      </Grid>
                    </Grid>

                    <Divider sx={{ my: 2 }} />

                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        💡 Reviewer Notes
                      </Typography>
                      <Paper elevation={0} sx={{ p: 2, backgroundColor: 'grey.100', borderRadius: 1 }}>
                        <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                          {message.data.processedComplaint.comments}
                        </Typography>
                      </Paper>
                    </Box>

                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                      {message.timestamp}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            )}

            {message.type === 'error' && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Alert 
                  severity="error" 
                  icon={<WarningIcon />}
                  sx={{ maxWidth: '70%' }}
                >
                  <Typography variant="body2">{message.text}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                    {message.timestamp}
                  </Typography>
                </Alert>
              </Box>
            )}
          </Box>
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center', my: 2 }}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              Processing your complaint...
            </Typography>
          </Box>
        )}
      </Box>

      {/* Input Area */}
      <Paper elevation={3} sx={{ p: 2, backgroundColor: 'background.paper' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe your complaint here..."
            disabled={isLoading}
            variant="outlined"
            size="small"
          />
          <Button
            onClick={sendComplaint}
            disabled={isLoading || !inputText.trim()}
            variant="contained"
            endIcon={isLoading ? <CircularProgress size={16} /> : <SendIcon />}
            sx={{ minWidth: 100, height: 'fit-content' }}
          >
            Send
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ComplaintChatBot;
