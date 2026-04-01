export class AudioNarration {
  constructor() {
    this.synth = window.speechSynthesis;
    this.currentUtterance = null;
  }

  speak(text, onEndCallback) {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
    
    // Slight delay to ensure cancel finishes
    setTimeout(() => {
        this.currentUtterance = new SpeechSynthesisUtterance(text);
        
        // Try to find a good English voice
        const voices = this.synth.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
        if (preferredVoice) {
            this.currentUtterance.voice = preferredVoice;
        }

        this.currentUtterance.rate = 0.9; // Slightly slower for educational purposes
        this.currentUtterance.pitch = 1.0;

        if (onEndCallback) {
            this.currentUtterance.onend = onEndCallback;
        }

        this.synth.speak(this.currentUtterance);
    }, 50);
  }

  stop() {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
  }

  pause() {
      if (this.synth.speaking && !this.synth.paused) {
          this.synth.pause();
      }
  }

  resume() {
      if (this.synth.paused) {
          this.synth.resume();
      }
  }
}

// Singleton instance
export const audioNarration = typeof window !== 'undefined' ? new AudioNarration() : null;
