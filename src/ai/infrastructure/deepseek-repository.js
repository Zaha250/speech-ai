import { IAIRepository } from '../../core/domain/repositories.js';
import fetch from 'node-fetch';

export class DeepSeekRepository extends IAIRepository {
    constructor(apiKey, modelConfig = {}) {
        super();
        this.apiKey = apiKey;
        this.baseURL = 'https://api.deepseek.com/v1';
        this.model = modelConfig.model || 'deepseek-chat';
        this.temperature = modelConfig.temperature || 0.7;
        this.maxTokens = modelConfig.maxTokens || 2000;
    }

    async generateResponse(prompt, context = null) {
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'Ты полезный AI-ассистент. Отвечай кратко, понятно и на русском языке. Будь вежливым и helpful.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: this.temperature,
                    max_tokens: this.maxTokens,
                    stream: false
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`HTTP ${response.status}: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();

            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid response format from DeepSeek API');
            }

            return data.choices[0].message.content;

        } catch (error) {
            if (error.message.includes('401')) {
                throw new Error('Неверный API ключ DeepSeek');
            }
            if (error.message.includes('429')) {
                throw new Error('Превышен лимит запросов к DeepSeek API');
            }
            if (error.message.includes('500')) {
                throw new Error('Внутренняя ошибка сервера DeepSeek');
            }
            throw new Error(`DeepSeek API error: ${error.message}`);
        }
    }

    // Метод для потокового ответа (опционально)
    async *generateStreamResponse(prompt) {
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'Ты полезный AI-ассистент. Отвечай кратко, понятно и на русском языке.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: this.temperature,
                    max_tokens: this.maxTokens,
                    stream: true
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');

                    for (const line of lines) {
                        if (line.startsWith('data: ') && !line.includes('[DONE]')) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                if (data.choices[0].delta.content) {
                                    yield data.choices[0].delta.content;
                                }
                            } catch (e) {
                                // Игнорируем ошибки парсинга
                            }
                        }
                    }
                }
            } finally {
                reader.releaseLock();
            }

        } catch (error) {
            throw new Error(`DeepSeek stream error: ${error.message}`);
        }
    }
}
