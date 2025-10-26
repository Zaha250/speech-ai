import { Conversation } from '../domain/entities.js';
import {
    ProcessVoiceInputUseCase,
    HandleVoiceCommandUseCase,
    StartVoiceRecognitionUseCase
} from '../application/use-cases.js';
import {ConversationService} from "../domain/services.js";

export class DIContainer {
    constructor(config) {
        this.config = config;
        this.services = new Map();
        this.setupContainer();
    }

    setupContainer() {
        this.register('conversation', () => new Conversation());
        this.register('conversationService', (c) => new ConversationService(c.get('conversation')));
    }

    register(name, factory) {
        this.services.set(name, factory);
    }

    get(name) {
        if (!this.services.has(name)) {
            throw new Error(`Service ${name} not registered`);
        }

        const factory = this.services.get(name);
        return factory(this);
    }

    createProcessVoiceInputUseCase(aiRepo, ttsRepo) {
        return new ProcessVoiceInputUseCase(
            aiRepo,
            this.get('conversationService'),
            ttsRepo
        );
    }

    createHandleVoiceCommandUseCase(ttsRepo) {
        return new HandleVoiceCommandUseCase(
            this.get('conversationService'),
            ttsRepo
        );
    }

    createStartVoiceRecognitionUseCase(speechRepo, processUseCase, commandUseCase) {
        return new StartVoiceRecognitionUseCase(
            speechRepo,
            processUseCase,
            commandUseCase
        );
    }
}
