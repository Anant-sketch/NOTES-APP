const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));


// In-memory array to store notes
let notes = [];

// GET /notes - Retrieve all notes
app.get('/notes', (req, res) => {
  res.json(notes);
});

// POST /notes - Create a new note
app.post('/notes', (req, res) => {
  const { title, content, category } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }
  
  const newNote = {
    id: Date.now().toString(), // Generate a unique ID
    title,
    content,
    category: category || 'General',
    createdAt: new Date().toISOString()
  };
  
  notes.push(newNote);
  res.status(201).json(newNote);
});

// DELETE /notes/:id - Delete a note by ID
app.delete('/notes/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = notes.length;
  
  notes = notes.filter(note => note.id !== id);
  
  if (notes.length < initialLength) {
    res.json({ message: 'Note deleted successfully' });
  } else {
    res.status(404).json({ error: 'Note not found' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
