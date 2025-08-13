class SoundManager {
  constructor() {
    this.sounds = {};
    this.isEnabled = true;
    this.volume = 1.0;
    this.init();
  }

  init() {
    // tạo fallback sounds
    this.createFallbackSound("click");
    this.createFallbackSound("gameOver");
    this.createFallbackSound("completed");
  }
  // tạo âm thanh fallback
  createFallbackSound(name) {
    try {
      const audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      // tạo oscillator(tạo âm thanh)
      const oscillator = audioContext.createOscillator();
      // tạo gain node(điều chỉnh âm lượng)
      const gainNode = audioContext.createGain();
      // kết nối oscillator và gain node
      oscillator.connect(gainNode);
      // kết nối gain node và destination
      gainNode.connect(audioContext.destination);

      switch (name) {
        case "click":
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(
            1200,
            audioContext.currentTime + 0.1
          );
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.1
          );
          break;
        case "gameOver":
          oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(
            100,
            audioContext.currentTime + 0.5
          );
          gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.5
          );
          break;
        case "completed":
          oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
          oscillator.frequency.setValueAtTime(
            659,
            audioContext.currentTime + 0.2
          );
          oscillator.frequency.setValueAtTime(
            784,
            audioContext.currentTime + 0.4
          );
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.6
          );
          break;
        default:
          oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
          gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.2
          );
      }

      oscillator.start(audioContext.currentTime);
      oscillator.stop(
        audioContext.currentTime + (name === "completed" ? 0.6 : 0.2)
      );

      // lưu lại âm thanh
      this.sounds[name] = {
        play: () => this.createFallbackSound(name),
        volume: this.volume,
      };
    } catch (error) {
      console.warn(`Failed to create fallback sound: ${name}`, error);
      this.sounds[name] = {
        play: () => {},
        volume: this.volume,
      };
    }
  }
  // phát âm thanh
  play(soundName) {
    if (!this.isEnabled || !this.sounds[soundName]) {
      return;
    }

    try {
      const sound = this.sounds[soundName];
      sound.play();
    } catch (error) {
      console.warn(`Error playing sound: ${soundName}`, error);
    }
  }
}

// tạo singleton
const soundManager = new SoundManager();

export default soundManager;
