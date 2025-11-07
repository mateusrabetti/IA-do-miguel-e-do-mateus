// Importa as bibliotecas necessárias
require('dotenv').config(); // Para carregar a chave do arquivo .env
const express = require('express');
const { GoogleGenAI } = require('@google/genai'); 
const path = require('path');

const app = express();
const port = 3000;

// Inicializa a API do Gemini com a chave carregada de forma segura
if (!process.env.GEMINI_API_KEY) {
    console.error("ERRO: A variável de ambiente GEMINI_API_KEY não está configurada.");
    process.exit(1);
}
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

// Middleware para analisar o corpo JSON das requisições POST
app.use(express.json());

// Serve os arquivos estáticos (index.html, script.js, etc.)
app.use(express.static(path.join(__dirname, ''))); 

// Cria o endpoint (rota) que o frontend (script.js) irá chamar
app.post('/api/chat', async (req, res) => {
    const { prompt } = req.body;
    
    if (!prompt) {
        return res.status(400).json({ error: 'O campo "prompt" é obrigatório.' });
    }

    try {
        // Chama a API do Gemini
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash', // Modelo rápido para chat
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });

        const aiResponseText = response.text;
        
        // Envia a resposta da IA de volta para o frontend
        res.json({ response: aiResponseText });

    } catch (error) {
        console.error('Erro na chamada da API do Gemini:', error);
        res.status(500).json({ error: 'Falha ao se comunicar com a IA.' });
    }
});

// Inicia o servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
    console.log(`Acesse http://localhost:${port} no seu navegador.`);
});