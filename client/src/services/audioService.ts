type SoundName = 'collision' | 'scope_click' | 'or_ambient' | 'success' | 'warning' | 'hit' | 'background';

interface AudioInstance {
  audio: HTMLAudioElement;
  isLooping: boolean;
}

class AudioService {
  private sounds: Map<SoundName, AudioInstance>;
  private isMuted: boolean;
  private isLoaded: boolean;

  constructor() {
    this.sounds = new Map();
    this.isMuted = false;
    this.isLoaded = false;
  }

  async preload(): Promise<void> {
    const soundFiles: Record<SoundName, string> = {
      collision: '/sounds/collision.mp3',
      scope_click: '/sounds/scope_click.mp3',
      or_ambient: '/sounds/or_ambient.mp3',
      success: '/sounds/success.mp3',
      warning: '/sounds/hit.mp3',
      hit: '/sounds/hit.mp3',
      background: '/sounds/background.mp3'
    };

    const loadPromises = Object.entries(soundFiles).map(([name, path]) => {
      return new Promise<void>((resolve) => {
        const audio = new Audio(path);
        audio.preload = 'auto';
        audio.addEventListener('canplaythrough', () => resolve(), { once: true });
        audio.addEventListener('error', () => {
          console.warn(`Failed to load sound: ${name}`);
          resolve();
        });
        this.sounds.set(name as SoundName, { audio, isLooping: false });
      });
    });

    await Promise.all(loadPromises);
    this.isLoaded = true;
  }

  play(soundName: SoundName, volume: number = 0.5): void {
    if (this.isMuted) return;

    const sound = this.sounds.get(soundName);
    if (sound) {
      const clone = sound.audio.cloneNode() as HTMLAudioElement;
      clone.volume = Math.min(1, Math.max(0, volume));
      clone.play().catch((err) => {
        console.warn(`Failed to play sound ${soundName}:`, err);
      });
    }
  }

  playLoop(soundName: SoundName, volume: number = 0.3): void {
    if (this.isMuted) return;

    const sound = this.sounds.get(soundName);
    if (sound) {
      sound.audio.loop = true;
      sound.audio.volume = Math.min(1, Math.max(0, volume));
      sound.isLooping = true;
      sound.audio.play().catch((err) => {
        console.warn(`Failed to play looping sound ${soundName}:`, err);
      });
    }
  }

  stop(soundName: SoundName): void {
    const sound = this.sounds.get(soundName);
    if (sound) {
      sound.audio.pause();
      sound.audio.currentTime = 0;
      sound.isLooping = false;
    }
  }

  stopAll(): void {
    this.sounds.forEach((sound) => {
      sound.audio.pause();
      sound.audio.currentTime = 0;
      sound.isLooping = false;
    });
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    
    if (this.isMuted) {
      this.sounds.forEach((sound) => {
        if (sound.isLooping) {
          sound.audio.pause();
        }
      });
    } else {
      this.sounds.forEach((sound) => {
        if (sound.isLooping) {
          sound.audio.play().catch(() => {});
        }
      });
    }

    return this.isMuted;
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  isReady(): boolean {
    return this.isLoaded;
  }
}

export const audioService = new AudioService();
