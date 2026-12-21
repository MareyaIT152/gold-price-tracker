
import {
  Component,
  OnDestroy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import {
  GoldDataService,
  HistoryEntry
} from '../../services/gold-data';

import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

@Component({
  selector: 'app-trend-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './trend-chart.html',
  styleUrl: './trend-chart.css'
})
export class TrendChartComponent implements OnDestroy {

  selectedKarat: string = '21K';

  karats: string[] = ['18K', '21K', '22K', '24K'];

  history: HistoryEntry[] = [];

  prices: number[] = [];

  currentPrice = 0;
  highestPrice = 0;
  lowestPrice = 0;
  previousPrice = 0;

  change = 0;
  changePercent = 0;

  svgPoints = '';
  areaPoints = '';

  lastX = 0;
  lastY = 0;

  private pricesSubscription: Subscription;

  constructor(
    private goldService: GoldDataService,
    private accessibilityService: AccessibilityService,
    public speechReader: SpeechReaderService
  ) {

    this.pricesSubscription =
      this.goldService.todayPrices$.subscribe(() => {

        this.history = this.goldService.getHistory();

        this.updateChart();

      });
  }

  // التحقق من تفعيل القراءة الصوتية
  get voiceEnabled(): boolean {
    return this.accessibilityService.settings.voiceEnabled;
  }

  // التحقق من حالة قراءة هذا القسم
  get isTrendReading(): boolean {
    return this.speechReader.isReadingSection('trend-chart');
  }

  // تحويل العيار المختار إلى كلمات عربية
  get selectedKaratArabic(): string {

    const karatNames: Record<string, string> = {
      '18K': 'ثمانية عشر',
      '21K': 'واحد وعشرين',
      '22K': 'اثنين وعشرين',
      '24K': 'أربعة وعشرين'
    };

    return karatNames[this.selectedKarat] || 'واحد وعشرين';
  }

  // قراءة قسم الرسم البياني أو إيقاف القراءة
  toggleReading(): void {

    if (!this.voiceEnabled) {
      return;
    }

    const karatText = this.selectedKaratArabic;

    let text = `
      تحليل اتجاه الأسعار.
      مؤشرات وتحليلات.
      استكشف التغيرات في بيانات الذهب التجريبية،
      وقارن القيم بين مختلف العيارات.
      تنبيه: البيانات المعروضة تجريبية لأغراض العرض.
      اختر عيار الذهب.
      العيارات المتاحة هي ثمانية عشر، وواحد وعشرين، واثنين وعشرين، وأربعة وعشرين.
      العيار المختار حاليًا هو عيار ${karatText} قيراطًا.
    `;

    if (this.history.length > 0 && this.prices.length > 0) {

      text += `
        تحليل بيانات عيار ${karatText} قيراطًا.
        توزيع القيم التجريبية حسب الأيام.
        آخر ثلاثين نقطة.
        المؤشرات والإحصائيات.
        آخر قيمة تجريبية هي ${this.currentPrice.toFixed(2)} ريال عُماني للجرام.
        أعلى قيمة بالعينة هي ${this.highestPrice.toFixed(2)} ريال عُماني.
        أقل قيمة بالعينة هي ${this.lowestPrice.toFixed(2)} ريال عُماني.
        القيمة السابقة هي ${this.previousPrice.toFixed(2)} ريال عُماني.
        الفرق بين آخر نقطتين هو ${this.change.toFixed(2)} ريال عُماني.
        نسبة التغير هي ${this.changePercent.toFixed(2)} بالمئة.
      `;

      text += `
        بداية البيانات المعروضة ${this.history[0].date}.
        نهاية البيانات المعروضة ${this.history[this.history.length - 1].date}.
      `;

    } else {

      text += `
        لا توجد بيانات متاحة حاليًا لعرض الرسم البياني.
      `;

    }

    text += `
      تنبيه مهم.
      بيانات الرسم البياني مولّدة تجريبيًا لأغراض العرض،
      ولا تمثل أسعار الذهب الفعلية خلال آخر ثلاثين يومًا.
    `;

    this.speechReader.toggleSection(text, 'trend-chart');
  }

  // تغيير عيار الذهب
  selectKarat(karat: string): void {

    if (this.selectedKarat === karat) {
      return;
    }

    // إيقاف القراءة السابقة عند تغيير العيار
    if (this.isTrendReading) {
      this.speechReader.stop();
    }

    this.selectedKarat = karat;

    this.updateChart();
  }

  // تحديث بيانات الرسم البياني
  updateChart(): void {

    const key = (
      'k' + this.selectedKarat.replace('K', '')
    ) as 'k18' | 'k21' | 'k22' | 'k24';

    this.prices = this.history
      .map(row => row[key])
      .filter(price => Number.isFinite(price));

    if (this.prices.length === 0) {
      this.currentPrice = 0;
      this.highestPrice = 0;
      this.lowestPrice = 0;
      this.previousPrice = 0;
      this.change = 0;
      this.changePercent = 0;

      this.svgPoints = '';
      this.areaPoints = '';

      return;
    }

    // حساب المؤشرات
    this.currentPrice = this.prices[this.prices.length - 1];

    this.previousPrice = this.prices.length > 1
      ? this.prices[this.prices.length - 2]
      : this.currentPrice;

    this.highestPrice = Math.max(...this.prices);
    this.lowestPrice = Math.min(...this.prices);

    this.change = +(
      this.currentPrice - this.previousPrice
    ).toFixed(2);

    this.changePercent = this.previousPrice !== 0
      ? +((this.change / this.previousPrice) * 100).toFixed(2)
      : 0;

    // تجهيز نقاط SVG
    const width = 640;
    const height = 240;
    const padding = 24;

    const min = this.lowestPrice;
    const max = this.highestPrice;

    const range = max - min || 1;

    const usableWidth = width - padding * 2;
    const usableHeight = height - padding * 2;

    const coordinates = this.prices.map((price, index) => {

      const x = this.prices.length === 1
        ? width / 2
        : padding + (
            index * usableWidth / (this.prices.length - 1)
          );

      const y = height - padding -
        ((price - min) / range) * usableHeight;

      return {
        x: +x.toFixed(2),
        y: +y.toFixed(2)
      };
    });

    this.svgPoints = coordinates
      .map(point => `${point.x},${point.y}`)
      .join(' ');

    // المساحة الملونة أسفل الخط
    this.areaPoints =
      `${padding},${height - padding} ` +
      `${this.svgPoints} ` +
      `${width - padding},${height - padding}`;

    // موضع آخر نقطة في الرسم
    const lastPoint = coordinates[coordinates.length - 1];

    this.lastX = lastPoint.x;
    this.lastY = lastPoint.y;
  }

  ngOnDestroy(): void {
    this.pricesSubscription.unsubscribe();
  }
}
