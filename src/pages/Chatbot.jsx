import React, { useState, useRef, useEffect } from 'react';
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
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemButton,
  ListItemText
} from '@mui/material';
import {
  Send as SendIcon,
  Clear as ClearIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Warning as WarningIcon,
  Login as LoginIcon,
  List as ListIcon
} from '@mui/icons-material';
import axios from 'axios';

const Chatbot = () => {
  // State management
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authCredentials, setAuthCredentials] = useState({ email: '', password: '' });
  const [showComplaintsDialog, setShowComplaintsDialog] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [threadId] = useState(() => `thread_${Date.now()}`);
  const [jwtToken, setJwtToken] = useState(() => localStorage.getItem('token') || '');

  const messagesEndRef = useRef(null);

  // LLM Response from Langgraph
  const getLLMResponse = async (messageText) => {
    try {
        const threadId = sessionId; // Use sessionId as threadId
        console.log('Sending message to LLM:', messageText, 'with threadId:', threadId);
        const msg = { text: messageText };
        const response = await axios.post('http://localhost:5000/api/llm-response', {
            query: messageText,
            threadId: threadId
        }, {
            headers: {
          'Content-Type': 'application/json',
          'Authorization': jwtToken
            }
        });

        if (!response.statusText.includes('OK')) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = response.data.response;
        
        // result is already a string, send it directly
        console.log('LLM Response:', result);
        return {content: result};
    } catch (error) {
        console.error('Error in bot message handler:', error);
        return {content: `Error processing message: ${error.message}`};
    }
  };

  const processMessage = async (userInput) => {
    if (!userInput.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: userInput,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    try {
      // Get LLM response using LangGraph
      const llmResponse = await getLLMResponse(userInput);
      let finalResponse = llmResponse.content;
      let messageType = 'bot';
      let additionalData = null;

      // Check for special response patterns from tools
      if (finalResponse.includes('COMPLAINTS_BUTTONS:')) {
        const complaintsData = JSON.parse(finalResponse.split('COMPLAINTS_BUTTONS:')[1]);
        setComplaints(complaintsData);
        setShowComplaintsDialog(true);
        finalResponse = "Here are your complaints:";
      } else if (finalResponse.includes('submitted successfully') && finalResponse.includes('with id')) {
        // Extract complaint data from response if available
        messageType = 'bot';
      } else if (finalResponse.includes('User authenticated successfully')) {
        // Update token when authentication is successful
        const tokenMatch = finalResponse.match(/Token: (.+)/);
        if (tokenMatch) {
          setJwtToken(tokenMatch[1]);
        }
      }

      const botMessage = {
        id: Date.now() + 1,
        type: messageType,
        text: finalResponse,
        data: additionalData,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, botMessage]);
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

  const handleAuth = async () => {
    const authInput = `Please authenticate me with email: ${authCredentials.email} and password: ${authCredentials.password}`;

    try {
      const authResponse = await getLLMResponse(authInput);
      const authMessage = {
        id: Date.now(),
        type: 'bot',
        text: authResponse.content,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, authMessage]);
      setShowAuthDialog(false);
      setAuthCredentials({ email: '', password: '' });
    } catch (err) {
      const errorMessage = {
        id: Date.now(),
        type: 'error',
        text: `Authentication error: ${err.message}`,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMessage]);
      setShowAuthDialog(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      processMessage(inputText);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Utility functions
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
    <Container maxWidth="md" sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar position="static" sx={{ mb: 2 }}>
        <Toolbar>
          <BotIcon sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ResolveAI - Complaint Assistant
          </Typography>
          <IconButton color="inherit" onClick={() => setShowAuthDialog(true)}>
            <LoginIcon />
          </IconButton>
          <IconButton color="inherit" onClick={() => processMessage('view my complaints')}>
            <ListIcon />
          </IconButton>
          <IconButton color="inherit" onClick={clearChat}>
            <ClearIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Messages Area */}
      <Paper sx={{ flex: 1, p: 2, overflow: 'auto', mb: 2 }}>
        {messages.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <BotIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Welcome to ResolveAI!
            </Typography>
            <Typography color="textSecondary">
              I'm your complaint management assistant. I can help you submit complaints, view existing ones, and more!
            </Typography>
          </Box>
        )}

        {messages.map((message) => (
          <Box key={message.id} sx={{ mb: 2 }}>
            {message.type === 'user' && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Card sx={{ maxWidth: '70%', bgcolor: 'primary.main', color: 'white' }}>
                  <CardContent sx={{ py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PersonIcon sx={{ fontSize: 16, mr: 1 }} />
                      <Typography variant="caption">You</Typography>
                    </Box>
                    <Typography variant="body2">{message.text}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {message.timestamp}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            )}

            {(message.type === 'bot' || (!message.type)) && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Card sx={{ maxWidth: '70%' }}>
                  <CardContent sx={{ py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <BotIcon sx={{ fontSize: 16, mr: 1, color: 'primary.main' }} />
                      <Typography variant="caption">ResolveAI</Typography>
                    </Box>
                    <Typography variant="body2">{message.text}</Typography>
                    <Typography variant="caption" color="textSecondary">
                      {message.timestamp}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            )}

            {message.type === 'error' && (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Alert 
                  severity="error" 
                  icon={<WarningIcon />}
                  sx={{ maxWidth: '70%' }}
                >
                  <Typography variant="body2">{message.text}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    {message.timestamp}
                  </Typography>
                </Alert>
              </Box>
            )}
          </Box>
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={20} sx={{ mr: 1 }} />
            <Typography variant="body2" color="textSecondary">
              Processing your request...
            </Typography>
          </Box>
        )}

        <div ref={messagesEndRef} />
      </Paper>

      {/* Input Area */}
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={1} alignItems="center">
          <Grid item xs>
            <TextField
              fullWidth
              multiline
              maxRows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask me anything about complaints..."
              disabled={isLoading}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item>
            <Button
              onClick={() => processMessage(inputText)}
              disabled={isLoading || !inputText.trim()}
              variant="contained"
              endIcon={isLoading ? <CircularProgress size={16} /> : <SendIcon />}
              sx={{ minWidth: 100, height: 'fit-content' }}
            >
              Send
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Auth Dialog */}
      <Dialog open={showAuthDialog} onClose={() => setShowAuthDialog(false)}>
        <DialogTitle>Authenticate with College Credentials</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Email"
            type="email"
            fullWidth
            variant="outlined"
            value={authCredentials.email}
            onChange={(e) => setAuthCredentials({ ...authCredentials, email: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            variant="outlined"
            value={authCredentials.password}
            onChange={(e) => setAuthCredentials({ ...authCredentials, password: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAuthDialog(false)}>Cancel</Button>
          <Button onClick={handleAuth} variant="contained">Login</Button>
        </DialogActions>
      </Dialog>

      {/* Complaints List Dialog */}
      <Dialog 
        open={showComplaintsDialog} 
        onClose={() => setShowComplaintsDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Your Complaints</DialogTitle>
        <DialogContent>
          <List>
            {complaints.map((complaint) => (
              <ListItem key={complaint.id} divider>
                <ListItemText
                  primary={complaint.title}
                  secondary={`ID: ${complaint.id} | Status: ${complaint.status}`}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowComplaintsDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Chatbot;