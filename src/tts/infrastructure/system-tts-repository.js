import { ITTSRepository } from '../../core/domain/repositories.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class SystemTTSRepository extends ITTSRepository {
    constructor() {
        super();
        this.setupPlatform();
    }

    setupPlatform() {
        if (process.platform === 'darwin') {
            this.command = (text) => `say -v Milena "${this.escapeText(text)}"`;
        } else if (process.platform === 'linux') {
            this.command = (text) => `spd-say "${this.escapeText(text)}"`;
        } else if (process.platform === 'win32') {
            this.command = (text) => `powershell -Command "Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).Speak('${this.escapeText(text)}');"`;
        } else {
            this.command = null;
        }
    }

    escapeText(text) {
        return text.replace(/"/g, '\\"').replace(/'/g, "\\'");
    }

    async speak(text) {
        if (!this.command) {
            console.log('💡 TTS не поддерживается на этой платформе');
            return;
        }

        try {
            await execAsync(this.command(text));
        } catch (error) {
            console.log('❌ TTS error:', error.message);
        }
    }
}
