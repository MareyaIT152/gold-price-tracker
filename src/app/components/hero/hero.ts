
import {
  Component,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import {
  GoldDataService,
  KaratPrice
} from '../../services/gold-data';

import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.html',
  styleUrl: './hero.css'
})
export class HeroComponent implements OnDestroy {

  todayPrices: KaratPrice[] = [];

  loading = true;
  error = false;

  private pricesSubscription: Subscription;

  constructor(
    private goldService: GoldDataService,
    private cdr: ChangeDetectorRef,
    private accessibilityService: AccessibilityService,
    public speechReader: SpeechReaderService
  ) {

    this.pricesSubscription =
      this.goldService.todayPrices$.subscribe(prices => {

        this.todayPrices = prices;
        this.loading = this.goldService.loading;
        this.error = this.goldService.error;

        this.cdr.markForCheck();
      });
  }

  getPrice(karat: string): number | null {

    const item = this.todayPrices.find(
      price => price.karat === karat
    );

    return item ? item.price : null;
  }

  get voiceEnabled(): boolean {
    return this.accessibilityService.settings.voiceEnabled;
  }

  get isHeroReading(): boolean {
    return this.speechReader.isReadingSection('hero');
  }

  toggleReading(): void {

    if (!this.voiceEnabled) {
      return;
    }

    const price21 = this.getPrice('21K');
    const price24 = this.getPrice('24K');
    const price22 = this.getPrice('22K');

    let text = `
      أسعار الذهب في سلطنة عُمان.
      تابع أسعار الذهب في عُمان.
      تعرّف على أسعار الذهب لمختلف العيارات،
      وتابع سعر الجرام واستفد من حاسبة الذهب.
    `;

    text += `
      سعر الذهب الحالي.
      ${this.loading
        ? 'الأسعار قيد التحميل.'
        : this.error
          ? 'الأسعار غير متاحة حاليًا.'
          : price21 !== null
            ? `سعر جرام الذهب عيار واحد وعشرين هو ${price21.toFixed(2)} ريال عُماني.`
            : 'سعر عيار واحد وعشرين غير متاح.'}
    `;

    text += `
      معلومات السوق.
      المدينة مسقط، سلطنة عُمان.
      العملة الريال العُماني.
    `;

    text += `
      مؤشرات أسعار الذهب.
      ${price24 !== null
        ? `سعر جرام الذهب عيار أربعة وعشرين هو ${price24.toFixed(2)} ريال عُماني.`
        : 'سعر عيار أربعة وعشرين غير متاح.'}
      ${price22 !== null
        ? `سعر جرام الذهب عيار اثنين وعشرين هو ${price22.toFixed(2)} ريال عُماني.`
        : 'سعر عيار اثنين وعشرين غير متاح.'}
    `;

    text += `
      أدوات ذكية.
      حاسبة الذهب الذكية.
      احسب قيمة الذهب حسب العيار والوزن.
    `;

    this.speechReader.toggleSection(text, 'hero');
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.pricesSubscription.unsubscribe();
  }
}
