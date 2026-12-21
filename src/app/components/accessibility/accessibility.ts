import {
  Component,
  ElementRef,
  HostListener,
  ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  AccessibilityService,
  ContrastMode
} from '../../services/accessibility.service';

@Component({
  selector: 'app-accessibility',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './accessibility.html',
  styleUrl: './accessibility.css'
})
export class AccessibilityComponent {

  @ViewChild('dialog')
  dialog!: ElementRef<HTMLElement>;

  @ViewChild('openButton')
  openButton!: ElementRef<HTMLButtonElement>;

  isOpen = false;

  constructor(
    public accessibilityService: AccessibilityService
  ) {}

  get settings() {
    return this.accessibilityService.settings;
  }

  openModal(): void {
    this.isOpen = true;

    setTimeout(() => {
      this.dialog?.nativeElement.focus();
    });
  }

  closeModal(): void {
    this.isOpen = false;

    setTimeout(() => {
      this.openButton?.nativeElement.focus();
    });
  }

  setFontScale(scale: number): void {
    this.accessibilityService.setFontScale(scale);
  }

  setContrast(mode: ContrastMode): void {
    this.accessibilityService.setContrastMode(mode);
  }

  setEyeComfortIntensity(intensity: string | number): void {
    this.accessibilityService.setEyeComfortIntensity(
      Number(intensity)
    );
  }

  toggleVoice(): void {
    this.accessibilityService.setVoiceEnabled(
      !this.settings.voiceEnabled
    );
  }

  resetSettings(): void {
    this.accessibilityService.resetSettings();
  }

  onDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeModal();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements =
      this.dialog.nativeElement.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );

    if (!focusableElements.length) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];

    const lastElement =
      focusableElements[focusableElements.length - 1];

    if (
      event.shiftKey &&
      document.activeElement === firstElement
    ) {
      event.preventDefault();
      lastElement.focus();

    } else if (
      !event.shiftKey &&
      document.activeElement === lastElement
    ) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.closeModal();
    }
  }
}