type AudioElement = HTMLAudioElement;

class AudioManager {
    private audios: Set<AudioElement> = new Set();
    private isRecording: boolean = false;

    register(audio: AudioElement) {
        this.audios.add(audio);
    }

    unregister(audio: AudioElement) {
        this.audios.delete(audio);
    }

    pauseAll(except?: AudioElement) {
        this.audios.forEach((audio) => {
            if (audio !== except) {
                audio.pause();
            }
        });
    }

    startRecording() {
        this.isRecording = true;
        this.pauseAll(); // stop everything
    }

    stopRecording() {
        this.isRecording = false;
    }

    canPlay() {
        return !this.isRecording;
    }
}

export const audioManager = new AudioManager();