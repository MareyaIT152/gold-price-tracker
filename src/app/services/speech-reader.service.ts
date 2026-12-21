
import { Injectable } from '@angular/core';

export interface SpeechVoice {
  name: string;
  lang: string;
  voice: SpeechSynthesisVoice;
}

@Injectable({
  providedIn: 'root'
})
export class SpeechReaderService {

  private synthesis: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private voices: SpeechVoice[] = [];

  private enabled = false;
  private speaking = false;
  private paused = false;

  private speed = 1;
  private selectedVoiceName = '';
  private activeSectionId: string | null = null;
  private requestId = 0;

  constructor() {
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      this.synthesis = window.speechSynthesis;

      this.loadVoices();

      this.synthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
  }

  get isSupported(): boolean {
    return this.synthesis !== null;
  }

  get isSpeaking(): boolean {
    return this.speaking;
  }

  get isPaused(): boolean {
    return this.paused;
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  get readingSpeed(): number {
    return this.speed;
  }

  get availableVoices(): SpeechVoice[] {
    return [...this.voices];
  }

  get selectedVoice(): string {
    return this.selectedVoiceName;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;

    if (!enabled) {
      this.stop();
    }
  }

  setSpeed(speed: number): void {
    this.speed = Math.min(2, Math.max(0.5, speed));
  }

  setVoice(voiceName: string): void {
    this.selectedVoiceName = voiceName;
  }

  // يبقى القسم في وضع القراءة حتى يضغط المستخدم إيقاف
  isReadingSection(sectionId: string): boolean {
    return this.activeSectionId === sectionId;
  }

  toggleSection(text: string, sectionId: string): void {
    if (!this.enabled || !this.synthesis) {
      return;
    }

    if (this.isReadingSection(sectionId)) {
      this.stop();
      return;
    }

    this.speak(text, sectionId);
  }

  speak(text: string, sectionId: string): void {
    if (!this.synthesis || !this.enabled) {
      return;
    }

    const cleanText = text
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      return;
    }

    // إيقاف النطق السابق دون التأثير على النص الجديد
    this.stop();

    const currentRequest = ++this.requestId;

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = 'ar-OM';
    utterance.rate = this.speed;
    utterance.pitch = 1;
    utterance.volume = 1;

    this.loadVoices();

    const selectedVoice = this.voices.find(
      item => item.name === this.selectedVoiceName
    );

    const arabicVoice =
      selectedVoice?.voice ??
      this.getPreferredArabicVoice();

    if (arabicVoice) {
      utterance.voice = arabicVoice;
      utterance.lang = arabicVoice.lang;
    }

    this.activeSectionId = sectionId;
    this.currentUtterance = utterance;

    utterance.onstart = () => {
      if (currentRequest !== this.requestId) {
        return;
      }

      this.speaking = true;
      this.paused = false;
    };

    // انتهاء الجملة لا يعني إيقاف وضع القراءة
    utterance.onend = () => {
      if (currentRequest !== this.requestId) {
        return;
      }

      this.clearUtteranceState();
    };

    utterance.onerror = event => {
      if (currentRequest !== this.requestId) {
        return;
      }

      console.error(
        'Speech reading error:',
        event.error
      );

      this.clearUtteranceState();
    };

    try {
      this.synthesis.cancel();
      this.synthesis.speak(utterance);
    } catch (error) {
      console.error('Unable to start speech:', error);
      this.clearUtteranceState();
    }
  }

  pause(): void {
    if (!this.synthesis || !this.speaking || this.paused) {
      return;
    }

    this.synthesis.pause();
    this.paused = true;
  }

  resume(): void {
    if (!this.synthesis || !this.paused) {
      return;
    }

    this.synthesis.resume();
    this.paused = false;
  }

  // الإيقاف الكامل يتم فقط بطلب صريح
  stop(): void {
    this.requestId++;

    if (this.synthesis) {
      this.synthesis.cancel();
    }

    this.activeSectionId = null;
    this.clearUtteranceState();
  }

  // إنهاء النطق الحالي مع الاحتفاظ بوضع القراءة
  private clearUtteranceState(): void {
    this.currentUtterance = null;
    this.speaking = false;
    this.paused = false;
  }

  private getPreferredArabicVoice():
    SpeechSynthesisVoice | undefined {

    const preferredVoiceNames = [
      'عبدالله',
      'عائشة'
    ];

    for (const name of preferredVoiceNames) {
      const voice = this.voices.find(item =>
        item.name.includes(name) &&
        item.lang.toLowerCase() === 'ar-om'
      );

      if (voice) {
        return voice.voice;
      }
    }

    return this.voices.find(item =>
      item.lang.toLowerCase().startsWith('ar')
    )?.voice;
  }

  private loadVoices(): void {
    if (!this.synthesis) {
      return;
    }

    this.voices = this.synthesis
      .getVoices()
      .filter(voice =>
        voice.lang.toLowerCase().startsWith('ar')
      )
      .map(voice => ({
        name: voice.name,
        lang: voice.lang,
        voice
      }));

    if (
      this.selectedVoiceName &&
      !this.voices.some(
        item => item.name === this.selectedVoiceName
      )
    ) {
      this.selectedVoiceName = '';
    }

    if (!this.selectedVoiceName) {
      const preferredVoice = this.getPreferredArabicVoice();

      if (preferredVoice) {
        this.selectedVoiceName = preferredVoice.name;
      }
    }
  }
}
