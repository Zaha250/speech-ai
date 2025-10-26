export class Conversation {
    constructor() {
        this.messages = [];
        this.maxHistoryLength = 20;
    }

    addMessage(role, content) {
        this.messages.push({ role, content, timestamp: new Date() });

        // Ограничиваем размер истории
        if (this.messages.length > this.maxHistoryLength) {
            this.messages = this.messages.slice(-this.maxHistoryLength);
        }
    }

    getContext(maxMessages = 6) {
        return this.messages.slice(-maxMessages * 2); // user + assistant пары
    }

    clear() {
        this.messages = [];
    }
}

export class SpeechResult {
    constructor(text, isFinal = true, confidence = 1.0) {
        this.text = text;
        this.isFinal = isFinal;
        this.confidence = confidence;
        this.timestamp = new Date();
    }
}
