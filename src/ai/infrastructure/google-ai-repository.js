import { IAIRepository } from '../../core/domain/repositories.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

export class GoogleAIRepository extends IAIRepository {
    constructor(apiKey, modelConfig = {}) {
        super();
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: modelConfig.model || "gemini-pro",
            generationConfig: {
                temperature: modelConfig.temperature || 0.7,
                topK: modelConfig.topK || 40,
                topP: modelConfig.topP || 0.95,
                maxOutputTokens: modelConfig.maxOutputTokens || 1024,
            }
        });
    }

    async generateResponse(prompt, context = null) {
        try {
            const result = await this.model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            if (error.message.includes('API_KEY_INVALID')) {
                throw new Error('Неверный API ключ Google AI');
            }
            if (error.message.includes('QUOTA_EXCEEDED')) {
                throw new Error('Превышена квота API');
            }
            throw new Error(`AI error: ${error.message}`);
        }
    }
}
