export class ConversationService {
    constructor(conversation) {
        this.conversation = conversation;
    }

    buildPrompt(userInput, systemPrompt = null) {
        const context = this.conversation.getContext();
        const basePrompt = systemPrompt || `Ты полезный AI-ассистент с голосовым интерфейсом. 
Отвечай кратко и понятно, так как ответы будут озвучиваться.
Используй русский язык. Будь вежливым и полезным.
Отвечай на том же языке, что и пользователь.`;

        if (context.length === 0) {
            return `${basePrompt}\n\nПользователь: ${userInput}\nАссистент:`;
        }

        const history = context
            .map(msg => `${msg.role === 'user' ? 'Пользователь' : 'Ассистент'}: ${msg.content}`)
            .join('\n');

        return `${basePrompt}\n\nИстория диалога:\n${history}\n\nПользователь: ${userInput}\nАссистент:`;
    }

    addUserMessage(content) {
        this.conversation.addMessage('user', content);
    }

    addAssistantMessage(content) {
        this.conversation.addMessage('assistant', content);
    }

    clearHistory() {
        this.conversation.clear();
    }
}
