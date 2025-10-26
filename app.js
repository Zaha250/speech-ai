import { DIContainer } from './src/core/infrastructure/container.js';
import { WebSpeechRepository } from './src/speech/infrastructure/web-speech-repository.js';
import { GoogleAIRepository } from './src/ai/infrastructure/google-ai-repository.js';
// import { OpenAIRepository } from './src/ai/infrastructure/openai-repository.js';
import { DeepSeekRepository } from './src/ai/infrastructure/deepseek-repository.js';
import { SystemTTSRepository } from './src/tts/infrastructure/system-tts-repository.js';
import dotenv from 'dotenv';

dotenv.config();

export class AIAssistantApp {
    constructor() {
        this.container = new DIContainer();
        this.setupDependencies();
    }

    setupDependencies() {
        const speechRepo = new WebSpeechRepository(3000);
        const aiRepo = this.createAIRepository();
        const ttsRepo = new SystemTTSRepository();

        const processUseCase = this.container.createProcessVoiceInputUseCase(aiRepo, ttsRepo);
        const commandUseCase = this.container.createHandleVoiceCommandUseCase(ttsRepo);
        const startRecognitionUseCase = this.container.createStartVoiceRecognitionUseCase(
            speechRepo,
            processUseCase,
            commandUseCase
        );

        this.useCases = {
            startRecognition: startRecognitionUseCase,
            processVoiceInput: processUseCase,
            handleVoiceCommand: commandUseCase
        };

        this.repositories = {
            speech: speechRepo,
            ai: aiRepo,
            tts: ttsRepo
        };
    }

    createAIRepository() {
        const aiProvider = process.env.AI_PROVIDER || 'deepseek';

        switch (aiProvider.toLowerCase()) {
            case 'google':
                if (!process.env.GOOGLE_AI_API_KEY) {
                    throw new Error('GOOGLE_AI_API_KEY не найден в .env');
                }
                return new GoogleAIRepository(process.env.GOOGLE_AI_API_KEY, {
                    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
                    maxOutputTokens: parseInt(process.env.AI_MAX_TOKENS) || 1024
                });

            /*case 'openai':
                if (!process.env.OPENAI_API_KEY) {
                    throw new Error('OPENAI_API_KEY не найден в .env');
                }
                return new OpenAIRepository(process.env.OPENAI_API_KEY, {
                    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
                    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7
                });*/

            case 'deepseek':
                if (!process.env.DEEPSEEK_API_KEY) {
                    throw new Error('DEEPSEEK_API_KEY не найден в .env');
                }
                return new DeepSeekRepository(process.env.DEEPSEEK_API_KEY, {
                    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
                    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
                    maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 2000
                });

            default:
                throw new Error(`Неизвестный AI провайдер: ${aiProvider}`);
        }
    }

    async start() {
        const aiProvider = process.env.AI_PROVIDER || 'deepseek';

        console.log('🚀 AI Assistant (Clean Architecture) запущен!');
        console.log('================================');
        console.log('Конфигурация:');
        console.log(`- AI Provider: ${aiProvider}`);
        console.log(`- Speech: Web Speech API`);
        console.log(`- TTS: System TTS`);
        console.log('================================\n');

        await this.useCases.startRecognition.execute();
    }

    async stop() {
        await this.repositories.speech.stopRecognition();
        console.log('🛑 Приложение остановлено');
    }

    // Метод для тестирования DeepSeek
    async testDeepSeek() {
        if (this.repositories.ai instanceof DeepSeekRepository) {
            console.log('🧪 Тестируем DeepSeek API...');
            try {
                const testResponse = await this.repositories.ai.generateResponse('Привет! Ответь коротко: как дела?');
                console.log('✅ DeepSeek тест:', testResponse);
            } catch (error) {
                console.error('❌ DeepSeek тест failed:', error.message);
            }
        }
    }
}

// Запуск приложения
async function main() {
    try {
        const app = new AIAssistantApp();

        // Опционально: протестировать DeepSeek при запуске
        if (process.env.TEST_AI_ON_STARTUP === 'true') {
            await app.testDeepSeek();
        }

        await app.start();
    } catch (error) {
        console.error('❌ Фатальная ошибка:', error.message);
        process.exit(1);
    }
}

process.on('SIGINT', async () => {
    console.log('\n👋 До свидания!');
    process.exit(0);
});

main();
