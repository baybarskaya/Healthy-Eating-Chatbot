// Chat application state
let currentSessionId = null;
let userTurnCount = 0;
const MAX_TURNS = 5;

// DOM elements
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const chatMessages = document.getElementById('chat-messages');
const sendBtn = document.getElementById('send-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const sendText = document.getElementById('send-text');
const turnCounter = document.getElementById('turn-counter');
const sessionInfo = document.getElementById('session-info');
const sessionIdDisplay = document.getElementById('session-id-display');
const statusBadge = document.getElementById('status-badge');
const scoreContainer = document.getElementById('score-container');
const resetBtn = document.getElementById('reset-btn');

// Get CSRF token
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

const csrftoken = getCookie('csrftoken');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateTurnCounter();
    
    chatForm.addEventListener('submit', handleSubmit);
    resetBtn.addEventListener('click', resetSession);
    
    // Focus input on load
    messageInput.focus();
});

// Handle form submission
async function handleSubmit(e) {
    e.preventDefault();
    
    const message = messageInput.value.trim();
    if (!message) return;
    
    // Disable form
    setLoadingState(true);
    
    // Add user message to UI
    addMessageToUI('user', message);
    messageInput.value = '';
    userTurnCount++;
    updateTurnCounter();
    
    try {
        // Send message to API
        const response = await fetch('/api/ai/chat/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrftoken
            },
            body: JSON.stringify({
                message: message,
                session_id: currentSessionId
            })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        // Update session ID if new session
        if (!currentSessionId) {
            currentSessionId = data.session_id;
            updateSessionInfo();
        }
        
        // Add assistant reply to UI
        addMessageToUI('assistant', data.reply);
        
        // Check if session is finished
        if (data.finished) {
            await showScore();
            setFinishedState();
        }
        
    } catch (error) {
        console.error('Error:', error);
        addMessageToUI('assistant', 'Sorry, there was an error processing your message. Please try again.');
    } finally {
        setLoadingState(false);
        messageInput.focus();
    }
}

// Add message to chat UI
function addMessageToUI(role, content) {
    // Remove welcome message if exists
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${role}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.textContent = content;
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString();
    
    messageDiv.appendChild(bubble);
    messageDiv.appendChild(time);
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show score
async function showScore() {
    if (!currentSessionId) return;
    
    try {
        const response = await fetch(`/api/ai/score/${currentSessionId}/`);
        if (!response.ok) {
            throw new Error('Failed to fetch score');
        }
        
        const data = await response.json();
        
        // Update total score
        document.getElementById('total-score').textContent = data.score;
        
        // Update category scores
        const categoryScoresDiv = document.getElementById('category-scores');
        categoryScoresDiv.innerHTML = '';
        
        const categories = {
            'fruits_vegetables': '🍎 Fruits & Vegetables',
            'hydration': '💧 Hydration',
            'balanced_meals': '⚖️ Balanced Meals',
            'processed_foods': '🚫 Processed Foods',
            'meal_timing': '⏰ Meal Timing'
        };
        
        for (const [key, label] of Object.entries(categories)) {
            const score = Math.round(data.per_category[key] * 100);
            const item = document.createElement('div');
            item.className = 'category-score-item';
            item.innerHTML = `
                <div>
                    <div class="category-name">${label}</div>
                    <div class="progress">
                        <div class="progress-bar" role="progressbar" style="width: ${score}%" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>
                <div class="category-score-value">${score}%</div>
            `;
            categoryScoresDiv.appendChild(item);
        }
        
        // Show score container
        scoreContainer.classList.remove('d-none');
        scoreContainer.scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error fetching score:', error);
    }
}

// Update turn counter
function updateTurnCounter() {
    turnCounter.textContent = `Turn ${userTurnCount}/${MAX_TURNS}`;
}

// Update session info
function updateSessionInfo() {
    if (currentSessionId) {
        sessionInfo.textContent = `Session: ${currentSessionId.substring(0, 8)}...`;
        sessionIdDisplay.textContent = currentSessionId;
        statusBadge.textContent = 'Active';
        statusBadge.className = 'badge bg-warning text-black fw-bold px-3 py-2';
    } else {
        sessionInfo.textContent = 'Session: Not started';
        sessionIdDisplay.textContent = '-';
        statusBadge.textContent = 'Not Started';
        statusBadge.className = 'badge bg-warning text-black fw-bold px-3 py-2';
    }
}

// Set loading state
function setLoadingState(loading) {
    sendBtn.disabled = loading;
    messageInput.disabled = loading;
    if (loading) {
        loadingSpinner.classList.remove('d-none');
        sendText.textContent = 'Sending...';
    } else {
        loadingSpinner.classList.add('d-none');
        sendText.textContent = 'Send';
    }
}

// Set finished state
function setFinishedState() {
    messageInput.disabled = true;
    sendBtn.disabled = true;
    statusBadge.textContent = 'Finished';
    statusBadge.className = 'badge bg-warning text-black fw-bold px-3 py-2';
    turnCounter.textContent = 'Session Complete';
}

// Reset session
function resetSession() {
    if (confirm('Are you sure you want to start a new session? This will clear the current conversation.')) {
        currentSessionId = null;
        userTurnCount = 0;
        chatMessages.innerHTML = `
            <div class="welcome-message text-center text-muted py-5">
                <div class="mb-4">
                    <h4 class="fw-bold mb-3">Welcome to Healthy Eating Chatbot!</h4>
                    <p class="lead">Start a conversation about healthy eating. I'll evaluate your responses based on:</p>
                </div>
                <div class="row g-3 justify-content-center">
                    <div class="col-6 col-md-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center">
                                <div class="fs-1 mb-2">🍎</div>
                                <small class="text-muted">Fruits & Vegetables</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-md-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center">
                                <div class="fs-1 mb-2">💧</div>
                                <small class="text-muted">Hydration</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-md-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center">
                                <div class="fs-1 mb-2">⚖️</div>
                                <small class="text-muted">Balanced Meals</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-md-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center">
                                <div class="fs-1 mb-2">🚫</div>
                                <small class="text-muted">Processed Foods</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-md-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body text-center">
                                <div class="fs-1 mb-2">⏰</div>
                                <small class="text-muted">Meal Timing</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        scoreContainer.classList.add('d-none');
        messageInput.disabled = false;
        sendBtn.disabled = false;
        updateTurnCounter();
        updateSessionInfo();
        messageInput.focus();
    }
}

