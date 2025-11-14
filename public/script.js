const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const buttonText = document.getElementById('buttonText');
const buttonLoader = document.getElementById('buttonLoader');

// Handle Enter key
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

function setExample(text) {
    userInput.value = text;
    userInput.focus();
}

async function sendMessage() {
    const message = userInput.value.trim();

    if (!message) {
        return;
    }

    // Add user message to chat
    addMessage(message, 'user');

    // Clear input
    userInput.value = '';

    // Disable send button
    setLoading(true);

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });

        if (!response.ok) {
            throw new Error('Failed to get response from server');
        }

        const data = await response.json();

        // Add bot response to chat
        addMessage(data.response, 'bot');

    } catch (error) {
        console.error('Error:', error);
        addMessage('Sorry, I encountered an error processing your question. Please try again.', 'bot');
    } finally {
        setLoading(false);
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const senderLabel = sender === 'bot' ? 'Math Bot' : 'You';

    contentDiv.innerHTML = `<strong>${senderLabel}:</strong><p>${formatMessage(text)}</p>`;

    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatMessage(text) {
    // Convert newlines to <br> tags and preserve formatting
    return text
        .replace(/\n/g, '<br>')
        .replace(/•/g, '&bull;')
        .replace(/✓/g, '&check;');
}

function setLoading(isLoading) {
    if (isLoading) {
        sendButton.disabled = true;
        buttonText.style.display = 'none';
        buttonLoader.style.display = 'inline-block';
    } else {
        sendButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
}

// Focus input on load
window.addEventListener('load', () => {
    userInput.focus();
});
