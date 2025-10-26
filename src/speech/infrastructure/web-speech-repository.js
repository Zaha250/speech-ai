import { ISpeechRepository } from '../../core/domain/repositories.js';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import open from 'open';

const __dirname = dirname(fileURLToPath(import.meta.url));

export class WebSpeechRepository extends ISpeechRepository {
    constructor(port = 3000) {
        super();
        this.port = port;
        this.app = express();
        this.server = createServer(this.app);
        this.io = new Server(this.server);
        this.isListening = false;
        this.onResultCallback = null;

        this.setupWebServer();
        this.setupSocketIO();
    }

    setupWebServer() {
        this.app.use(express.static(join(__dirname, '../../../public')));

        this.app.get('/', (req, res) => {
            res.sendFile(join(__dirname, '../../../public/speech.html'));
        });

        this.app.get('/api/status', (req, res) => {
            res.json({
                status: 'running',
                listening: this.isListening
            });
        });
    }

    setupSocketIO() {
        this.io.on('connection', (socket) => {
            console.log('👂 Браузер подключен:', socket.id);

            socket.on('speech-result', (data) => {
                if (this.onResultCallback) {
                    this.onResultCallback({
                        text: data.text,
                        isFinal: data.isFinal || true
                    });
                }
            });

            socket.on('speech-start', () => {
                this.isListening = true;
            });

            socket.on('speech-end', () => {
                this.isListening = false;
            });

            socket.on('disconnect', () => {
                this.isListening = false;
            });
        });
    }

    async startRecognition(onResultCallback) {
        this.onResultCallback = onResultCallback;

        return new Promise((resolve, reject) => {
            this.server.listen(this.port, (err) => {
                if (err) {
                    reject(err);
                    return;
                }

                console.log(`🌐 Web Speech Server: http://localhost:${this.port}`);

                open(`http://localhost:${this.port}`).catch(() => {
                    console.log('📍 Откройте вручную:', `http://localhost:${this.port}`);
                });

                resolve();
            });
        });
    }

    async stopRecognition() {
        if (this.server) {
            this.server.close();
        }
    }

    broadcastCommand(command, data = {}) {
        this.io.emit('assistant-command', { command, ...data });
    }
}
