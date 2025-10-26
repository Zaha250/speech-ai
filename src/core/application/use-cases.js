export class ProcessVoiceInputUseCase {
    constructor(aiRepository, conversationService, ttsRepository) {
        this.aiRepository = aiRepository;
        this.conversationService = conversationService;
        this.ttsRepository = ttsRepository;
    }

    async execute(speechResult) {
        try {
            // Добавляем сообщение пользователя в историю
            this.conversationService.addUserMessage(speechResult.text);

            // Генерируем ответ через AI
            const prompt = this.conversationService.buildPrompt(speechResult.text);
            const aiResponse = await this.aiRepository.generateResponse(prompt);

            // Добавляем ответ ассистента в историю
            this.conversationService.addAssistantMessage(aiResponse);

            // Озвучиваем ответ
            if (this.ttsRepository) {
                await this.ttsRepository.speak(aiResponse);
            }

            return aiResponse;

        } catch (error) {
            throw new Error(`ProcessVoiceInputUseCase error: ${error.message}`);
        }
    }
}

export class HandleVoiceCommandUseCase {
    constructor(conversationService, ttsRepository) {
        this.conversationService = conversationService;
        this.ttsRepository = ttsRepository;
    }

    async execute(command) {
        const commands = {
            'очистить': () => {
                this.conversationService.clearHistory();
                return 'История диалога очищена';
            },
            'помощь': () => {
                return 'Доступные команды: "очистить" - очистить историю, "стоп" - завершить работу';
            },
            'статус': () => {
                return 'Система работает нормально';
            }
        };

        const response = commands[command] ? commands[command]() : null;

        if (response && this.ttsRepository) {
            await this.ttsRepository.speak(response);
        }

        return response;
    }

    isCommand(text) {
        const commands = ['очистить', 'помощь', 'стоп', 'статус'];
        return commands.some(command => text.toLowerCase().includes(command));
    }
}

export class StartVoiceRecognitionUseCase {
    constructor(speechRepository, processInputUseCase, handleCommandUseCase) {
        this.speechRepository = speechRepository;
        this.processInputUseCase = processInputUseCase;
        this.handleCommandUseCase = handleCommandUseCase;
    }

    async execute() {
        await this.speechRepository.startRecognition(async (speechResult) => {
            try {
                if (this.handleCommandUseCase.isCommand(speechResult.text)) {
                    const command = speechResult.text.toLowerCase();
                    await this.handleCommandUseCase.execute(command);
                } else {
                    await this.processInputUseCase.execute(speechResult);
                }
            } catch (error) {
                console.error('Use case execution error:', error);
            }
        });
    }
}
