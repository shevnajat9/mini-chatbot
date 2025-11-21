document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const themeToggle = document.getElementById('theme-toggle');

  let conversation = [];

  const friendlyThinkingMessages = [
    "Let me think...",
    "Just a moment...",
    "Processing your request...",
    "Hang on, I'm thinking...",
    "Almost there..."
  ];

  const addMessage = (content, sender, isFormatted = false) => {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);
    
    if (isFormatted) {
        messageElement.innerHTML = content;
    } else {
        messageElement.textContent = content;
    }

    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  };

  const addCopyButtons = (messageElement) => {
    const codeBlocks = messageElement.querySelectorAll('pre');
    codeBlocks.forEach((pre) => {
      const code = pre.querySelector('code');
      const copyButton = document.createElement('button');
      copyButton.className = 'copy-btn';
      copyButton.textContent = 'Copy';
      pre.appendChild(copyButton);

      copyButton.addEventListener('click', () => {
        navigator.clipboard.writeText(code.textContent).then(() => {
          copyButton.textContent = 'Copied!';
          copyButton.classList.add('copied');
          setTimeout(() => {
            copyButton.textContent = 'Copy';
            copyButton.classList.remove('copied');
          }, 2000);
        });
      });
    });
  };

  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) {
      return;
    }

    addMessage(userMessage, 'user');
    conversation.push({ role: 'user', text: userMessage });
    userInput.value = '';

    const randomThinkingMessage = friendlyThinkingMessages[Math.floor(Math.random() * friendlyThinkingMessages.length)];
    const thinkingMessage = addMessage(randomThinkingMessage, 'bot');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: conversation,
        }),
      });

      if (!response.ok) {
        thinkingMessage.textContent = 'Failed to get response from server.';
        return;
      }

      const data = await response.json();

      if (data && data.result) {
        const formattedResponse = marked.parse(data.result);
        thinkingMessage.innerHTML = formattedResponse;
        thinkingMessage.classList.add('formatted');
        addCopyButtons(thinkingMessage);
        conversation.push({ role: 'model', text: data.result });
      } else {
        thinkingMessage.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Error:', error);
      thinkingMessage.textContent = 'Failed to get response from server.';
    }
  });

  const applyTheme = (theme) => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
      themeToggle.checked = true;
    } else {
      document.body.classList.remove('dark-mode');
      themeToggle.checked = false;
    }
  };

  themeToggle.addEventListener('change', () => {
    const theme = themeToggle.checked ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
    applyTheme(theme);
  });

  const savedTheme = localStorage.getItem('theme') || 'light';
  applyTheme(savedTheme);
});