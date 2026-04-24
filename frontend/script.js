const API_URL = '/notes';

// DOM Elements
const notesContainer = document.getElementById('notesContainer');
const addNoteForm = document.getElementById('addNoteForm');
const searchInput = document.getElementById('searchInput');
const notesCount = document.getElementById('notesCount');
const submitNoteBtn = document.getElementById('submitNoteBtn');
const toastContainer = document.getElementById('toastContainer');

// State
let notes = [];

// Initialize app
async function init() {
    await fetchNotes();
    setupEventListeners();
}

// Fetch all notes from backend
async function fetchNotes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch notes');
        
        notes = await response.json();
        renderNotes(notes);
    } catch (error) {
        console.error('Error fetching notes:', error);
        showToast('Failed to load notes. Make sure backend is running.', 'error');
        notesContainer.innerHTML = `
            <div class="empty-state">
                <p>⚠️ Cannot connect to server.</p>
                <p style="font-size: 0.875rem; margin-top: 0.5rem; color: var(--text-muted);">Please start the Node.js backend using 'node server.js'</p>
            </div>
        `;
    }
}

// Render notes to the DOM
function renderNotes(notesToRender) {
    // Update count
    notesCount.textContent = `${notesToRender.length} note${notesToRender.length !== 1 ? 's' : ''}`;
    
    if (notesToRender.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-state">
                <p>No notes found. Create your first note!</p>
            </div>
        `;
        return;
    }
    
    // Sort notes by newest first
    const sortedNotes = [...notesToRender].sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
    );
    
    notesContainer.innerHTML = sortedNotes.map(note => `
        <div class="note-card" data-id="${note.id}">
            <span class="note-category">${escapeHTML(note.category)}</span>
            <h3 class="note-title">${escapeHTML(note.title)}</h3>
            <div class="note-content">${escapeHTML(note.content)}</div>
            <div class="note-footer">
                <span class="note-date">${formatDate(note.createdAt)}</span>
                <button class="btn-delete" onclick="deleteNote('${note.id}')" aria-label="Delete note">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 6h18"></path>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Add a new note
async function addNote(e) {
    e.preventDefault();
    
    const title = document.getElementById('noteTitle').value.trim();
    const category = document.getElementById('noteCategory').value.trim() || 'General';
    const content = document.getElementById('noteContent').value.trim();
    
    if (!title || !content) {
        showToast('Title and content are required', 'error');
        return;
    }
    
    submitNoteBtn.disabled = true;
    submitNoteBtn.textContent = 'Saving...';
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, category, content })
        });
        
        if (!response.ok) throw new Error('Failed to save note');
        
        const newNote = await response.json();
        notes.push(newNote);
        
        // If there's an active search, re-apply it; otherwise render all
        handleSearch();
        
        // Reset form
        addNoteForm.reset();
        showToast('Note added successfully!', 'success');
        
    } catch (error) {
        console.error('Error saving note:', error);
        showToast('Failed to save note', 'error');
    } finally {
        submitNoteBtn.disabled = false;
        submitNoteBtn.textContent = 'Save Note';
    }
}

// Delete a note
async function deleteNote(id) {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete note');
        
        // Remove from local state
        notes = notes.filter(note => note.id !== id);
        
        // Re-render
        handleSearch();
        showToast('Note deleted', 'success');
        
    } catch (error) {
        console.error('Error deleting note:', error);
        showToast('Failed to delete note', 'error');
    }
}

// Search / Filter notes
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        renderNotes(notes);
        return;
    }
    
    const filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(searchTerm) || 
        note.category.toLowerCase().includes(searchTerm) ||
        note.content.toLowerCase().includes(searchTerm)
    );
    
    renderNotes(filteredNotes);
}

// Setup Event Listeners
function setupEventListeners() {
    addNoteForm.addEventListener('submit', addNote);
    searchInput.addEventListener('input', handleSearch);
}

// Utility Functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon based on type
    const icon = type === 'success' 
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
    
    toast.innerHTML = `
        ${icon}
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Make deleteNote available globally for inline onclick handlers
window.deleteNote = deleteNote;

// Start app
init();