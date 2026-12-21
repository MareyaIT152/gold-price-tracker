
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SpeechReaderService } from './speech-reader.service';

export type ContrastMode = 'default' | 'high' | 'comfortable';

export interface AccessibilitySettings {
  fontScale: number;
  contrastMode: ContrastMode;
  voiceEnabled: boolean;
  eyeComfortIntensity: number;
}

@Injectable({
  providedIn: 'root'
})
export class AccessibilityService {

  private readonly storageKey = 'accessibilitySettings';

  private readonly minFontScale = 50;
  private readonly maxFontScale = 200;

  private readonly minEyeComfortIntensity = 0;
  private readonly maxEyeComfortIntensity = 100;

  private readonly defaultSettings: AccessibilitySettings = {
    fontScale: 100,
    contrastMode: 'default',
    voiceEnabled: false,
    eyeComfortIntensity: 35
  };

  private settingsSubject =
    new BehaviorSubject<AccessibilitySettings>(this.loadSettings());

  settings$ = this.settingsSubject.asObservable();

  get settings(): AccessibilitySettings {
    return this.settingsSubject.value;
  }

  constructor(
    private speechReader: SpeechReaderService
  ) {
    this.speechReader.setEnabled(this.settings.voiceEnabled);
    this.applySettings();
  }

  updateSettings(changes: Partial<AccessibilitySettings>): void {
    const updatedSettings: AccessibilitySettings = {
      ...this.settings,
      ...changes
    };

    updatedSettings.fontScale =
      this.normalizeFontScale(updatedSettings.fontScale);

    updatedSettings.eyeComfortIntensity =
      this.normalizeEyeComfortIntensity(
        updatedSettings.eyeComfortIntensity
      );

    this.settingsSubject.next(updatedSettings);

    this.saveSettings(updatedSettings);

    this.speechReader.setEnabled(updatedSettings.voiceEnabled);

    this.applySettings();
  }

  setFontScale(scale: number): void {
    this.updateSettings({
      fontScale: scale
    });
  }

  setContrastMode(mode: ContrastMode): void {
    this.updateSettings({
      contrastMode: mode
    });
  }

  setVoiceEnabled(enabled: boolean): void {
    this.updateSettings({
      voiceEnabled: enabled
    });
  }

  setEyeComfortIntensity(intensity: number): void {
    this.updateSettings({
      eyeComfortIntensity: intensity
    });
  }

  resetSettings(): void {
    const defaults = {
      ...this.defaultSettings
    };

    this.settingsSubject.next(defaults);

    this.saveSettings(defaults);

    this.speechReader.setEnabled(defaults.voiceEnabled);

    this.applySettings();
  }

  private normalizeFontScale(scale: number): number {
    const numericScale = Number(scale);

    if (!Number.isFinite(numericScale)) {
      return this.defaultSettings.fontScale;
    }

    return Math.min(
      this.maxFontScale,
      Math.max(this.minFontScale, numericScale)
    );
  }

  private normalizeEyeComfortIntensity(intensity: number): number {
    const numericIntensity = Number(intensity);

    if (!Number.isFinite(numericIntensity)) {
      return this.defaultSettings.eyeComfortIntensity;
    }

    return Math.min(
      this.maxEyeComfortIntensity,
      Math.max(this.minEyeComfortIntensity, numericIntensity)
    );
  }

  private loadSettings(): AccessibilitySettings {
    try {
      const saved = localStorage.getItem(this.storageKey);

      if (!saved) {
        return { ...this.defaultSettings };
      }

      const parsed = JSON.parse(saved);

      const contrastMode: ContrastMode =
        ['default', 'high', 'comfortable'].includes(parsed?.contrastMode)
          ? parsed.contrastMode
          : 'default';

      return {
        fontScale: this.normalizeFontScale(
          parsed?.fontScale ?? this.defaultSettings.fontScale
        ),

        contrastMode,

        voiceEnabled:
          typeof parsed?.voiceEnabled === 'boolean'
            ? parsed.voiceEnabled
            : this.defaultSettings.voiceEnabled,

        eyeComfortIntensity: this.normalizeEyeComfortIntensity(
          parsed?.eyeComfortIntensity ??
          this.defaultSettings.eyeComfortIntensity
        )
      };

    } catch {
      return { ...this.defaultSettings };
    }
  }

  private saveSettings(settings: AccessibilitySettings): void {
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.error(
        'Failed to save accessibility settings:',
        error
      );
    }
  }

  private applySettings(): void {
    const root = document.documentElement;
    const settings = this.settings;

    root.style.setProperty(
      '--accessibility-font-scale',
      `${settings.fontScale / 100}`
    );

    /*
     * Full-screen eye comfort filter.
     * Light mode maximum opacity: 42%.
     * Dark mode maximum opacity: 32%.
     */
    const lightAlpha =
      (settings.eyeComfortIntensity / 100) * 0.42;

    const darkAlpha =
      (settings.eyeComfortIntensity / 100) * 0.32;

    root.style.setProperty(
      '--eye-comfort-alpha',
      lightAlpha.toFixed(3)
    );

    root.style.setProperty(
      '--eye-comfort-dark-alpha',
      darkAlpha.toFixed(3)
    );

    root.dataset['contrast'] = settings.contrastMode;

    root.classList.toggle(
      'accessibility-high-contrast',
      settings.contrastMode === 'high'
    );

    root.classList.toggle(
      'accessibility-comfortable-colors',
      settings.contrastMode === 'comfortable' &&
      settings.eyeComfortIntensity > 0
    );
  }
}
