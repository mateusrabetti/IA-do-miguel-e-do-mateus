document.getElementById('sendButton').addEventListener('click', sendMessage);
document.getElementById('userInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

async function sendMessage() {
    const userInput = document.getElementById('userInput');
    const userMessageText = userInput.value.trim();
    
    if (userMessageText === "") return;

    // 1. Adiciona a mensagem do usuário na tela
    appendMessage(userMessageText, 'user-message');
    userInput.value = ''; // Limpa o input
    
    // Desabilita o input e o botão enquanto espera a resposta
    document.getElementById('sendButton').disabled = true;
    userInput.disabled = true;
    
    // Adiciona uma mensagem de "digitando..."
    const loadingMessage = appendMessage('Digitando...', 'ai-message', 'loading');
    
    try {
        // 2. Faz a chamada HTTP para o seu servidor backend
        const response = await fetch('/api/chat', { // Chamando o endpoint no nosso servidor
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt: userMessageText }),
        });

        if (!response.ok) {
            throw new Error(`Erro de rede ou no servidor: ${response.statusText}`);
        }

        const data = await response.json();
        const aiResponseText = data.response; // A resposta do Gemini que veio do servidor

        // 3. Remove a mensagem de carregamento e adiciona a resposta da IA
        loadingMessage.remove(); 
        appendMessage(aiResponseText, 'ai-message');

    } catch (error) {
        console.error('Erro ao buscar resposta da IA:', error);
        loadingMessage.remove(); 
        appendMessage('Desculpe, houve um erro ao processar sua solicitação.', 'ai-message');
    } finally {
        // Habilita novamente
        document.getElementById('sendButton').disabled = false;
        userInput.disabled = false;
        userInput.focus(); // Foca no input para próxima mensagem
    }
}

function appendMessage(text, className, id = null) {
    const messagesDiv = document.getElementById('messages');
    const message = document.createElement('div');
    message.className = `message ${className}`;
    message.textContent = text;
    if (id) {
        message.id = id;
    }
    messagesDiv.appendChild(message);
    
    // Mantém a rolagem no final (mensagem mais recente)
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    
    return message;
}