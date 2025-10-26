// Интерфейсы репозиториев
export class IAIRepository {
    async generateResponse(prompt, context) {
        throw new Error('Method not implemented');
    }
}

export class ISpeechRepository {
    async startRecognition(onResultCallback) {
        throw new Error('Method not implemented');
    }

    async stopRecognition() {
        throw new Error('Method not implemented');
    }
}

export class ITTSRepository {
    async speak(text) {
        throw new Error('Method not implemented');
    }
}
