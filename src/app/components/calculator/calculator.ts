
import {
  Component,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { GoldDataService } from '../../services/gold-data';
import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './calculator.html',
  styleUrl: './calculator.css'
})
export class CalculatorComponent implements OnDestroy {

  private _selectedKarat = '21K';
  private _weight = 0;

  private announcementTimer: ReturnType<typeof setTimeout> | null = null;

  result: number | null = null;

  karats: string[] = [
    '18K',
    '21K',
    '22K',
    '24K'
  ];

  loading = true;
  error = false;
  pricesAvailable = false;

  private pricesSubscription: Subscription;

  constructor(
    private goldService: GoldDataService,
    private cdr: ChangeDetectorRef,
    private accessibilityService: AccessibilityService,
    public speechReader: SpeechReaderService
  ) {

    this.pricesSubscription =
      this.goldService.todayPrices$.subscribe(prices => {

        this.loading = this.goldService.loading;
        this.error = this.goldService.error;

        this.pricesAvailable = prices.length > 0;

        if (this.weight > 0 && this.pricesAvailable) {
          this.calculate();
        } else {
          this.result = null;
          this.scheduleReadingUpdate();
        }

        this.cdr.markForCheck();

      });
  }

  // العيار المختار
  get selectedKarat(): string {
    return this._selectedKarat;
  }

  set selectedKarat(value: string) {

    if (!value || value === this._selectedKarat) {
      return;
    }

    this._selectedKarat = value;

    this.calculate(250);
  }

  // وزن الذهب
  get weight(): number {
    return this._weight;
  }

  set weight(value: number) {

    const newWeight = Number(value);

    const normalizedWeight =
      Number.isFinite(newWeight) && newWeight > 0
        ? newWeight
        : 0;

    if (normalizedWeight === this._weight) {
      return;
    }

    this._weight = normalizedWeight;

    this.calculate(650);
  }

  get voiceEnabled(): boolean {
    return this.accessibilityService.settings.voiceEnabled;
  }

  get isCalculatorReading(): boolean {
    return this.speechReader.isReadingSection('calculator');
  }

  // تحويل العيار إلى كلمات عربية
  private getKaratArabic(): string {

    const karatNames: Record<string, string> = {
      '18K': 'ثمانية عشر',
      '21K': 'واحد وعشرين',
      '22K': 'اثنين وعشرين',
      '24K': 'أربعة وعشرين'
    };

    return karatNames[this.selectedKarat] || 'واحد وعشرين';
  }

  // تنسيق الأرقام للقراءة الصوتية
  private formatNumberForSpeech(
    value: number,
    decimals: number = 2
  ): string {

    if (!Number.isFinite(value)) {
      return 'صفر';
    }

    const formatted = value
      .toFixed(decimals)
      .replace(/\.?0+$/, '');

    return formatted.replace('.', ' فاصلة ');
  }

  // بناء نص القراءة حسب البيانات الحالية
  private buildReadingText(): string {

    const karatText = this.getKaratArabic();

    let text = `
      حاسبة الذهب.
      أداة حساب ذكية.
      احسب القيمة التقديرية لذهبك حسب العيار والوزن.
      تفاصيل الذهب المختارة.
      عيار الذهب المختار هو ${karatText} قيراطًا.
    `;

    if (this.weight > 0) {

      text += `
        وزن الذهب هو
        ${this.formatNumberForSpeech(this.weight, 3)}
        جرام.
      `;

    } else {

      text += `
        لم يتم إدخال وزن الذهب بعد.
      `;

    }

    text += `
      حالة الأسعار.
      ${this.loading
        ? 'جارٍ تحميل أسعار الذهب.'
        : this.error
          ? 'تعذر الاتصال بخادم الأسعار. يرجى المحاولة لاحقًا.'
          : !this.pricesAvailable
            ? 'لا توجد أسعار متاحة حاليًا.'
            : 'أسعار الذهب متاحة حاليًا.'}
    `;

    if (this.result !== null && this.weight > 0) {

      text += `
        نتيجة الحساب التقديرية.
        قيمة الذهب هي
        ${this.formatNumberForSpeech(this.result, 2)}
        ريال عُماني.
        تفاصيل الحساب.
        العيار ${karatText} قيراطًا.
        الوزن ${this.formatNumberForSpeech(this.weight, 3)} جرام.
        القيمة الإجمالية
        ${this.formatNumberForSpeech(this.result, 2)}
        ريال عُماني.
      `;

    } else {

      text += `
        لم يتم حساب قيمة الذهب بعد.
        ${this.weight > 0
          ? 'الوزن مدخل، ولكن لا توجد نتيجة حساب متاحة حاليًا.'
          : 'يرجى إدخال وزن الذهب ثم الضغط على زر احسب قيمة الذهب.'}
      `;

    }

    text += `
      ملاحظة مهمة.
      القيمة المعروضة تقديرية حسب أسعار الجرام المتاحة،
      ولا تشمل المصنعية أو الضرائب أو أي رسوم إضافية.
      العملة هي الريال العُماني.
    `;

    return text;
  }

  // حساب قيمة الذهب
  calculate(announcementDelay: number = 550): void {

    if (
      this.loading ||
      this.error ||
      !this.pricesAvailable ||
      this.weight <= 0
    ) {

      this.result = null;

      this.scheduleReadingUpdate(announcementDelay);

      this.cdr.markForCheck();

      return;
    }

    const calculatedPrice =
      this.goldService.calculatePrice(
        this.selectedKarat,
        this.weight
      );

    this.result =
      calculatedPrice > 0 ? calculatedPrice : null;

    // تحديث القراءة عند تغير النتيجة
    this.scheduleReadingUpdate(announcementDelay);

    this.cdr.markForCheck();
  }

  // قراءة الحاسبة أو إيقافها
  toggleReading(): void {

    if (!this.voiceEnabled) {
      return;
    }

    const text = this.buildReadingText();

    this.speechReader.toggleSection(text, 'calculator');

    this.cdr.markForCheck();
  }

  // تحديث القراءة تلقائيًا عند تغيير البيانات
  private scheduleReadingUpdate(
    delay: number = 550
  ): void {

    // لا نبدأ قراءة جديدة إذا لم تكن القراءة مفعلة
    if (!this.voiceEnabled || !this.isCalculatorReading) {
      return;
    }

    // إلغاء الإعلان السابق إذا تغيرت البيانات مرة أخرى
    if (this.announcementTimer !== null) {
      clearTimeout(this.announcementTimer);
    }

    this.announcementTimer = setTimeout(() => {

      this.announcementTimer = null;

      // التأكد من أن القراءة ما زالت مفعلة
      if (!this.voiceEnabled || !this.isCalculatorReading) {
        return;
      }

      // قراءة العيار والوزن والنتيجة الجديدة
      const updatedText = `
        تم تحديث بيانات الذهب.
        ${this.buildReadingText()}
      `;

      this.speechReader.speak(
        updatedText,
        'calculator'
      );

      this.cdr.markForCheck();

    }, delay);
  }

  ngOnDestroy(): void {

    this.pricesSubscription.unsubscribe();

    if (this.announcementTimer !== null) {
      clearTimeout(this.announcementTimer);
      this.announcementTimer = null;
    }

    if (this.isCalculatorReading) {
      this.speechReader.stop();
    }
  }
}
