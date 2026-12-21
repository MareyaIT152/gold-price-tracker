
import {
  Component,
  OnDestroy,
  ChangeDetectorRef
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
  selector: 'app-history-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './history-table.html',
  styleUrl: './history-table.css'
})
export class HistoryTableComponent implements OnDestroy {

  history: HistoryEntry[] = [];

  private pricesSubscription: Subscription;

  constructor(
    private goldData: GoldDataService,
    private cdr: ChangeDetectorRef,
    private accessibilityService: AccessibilityService,
    public speechReader: SpeechReaderService
  ) {

    this.pricesSubscription =
      this.goldData.todayPrices$.subscribe(() => {

        // تحديث السجل حسب العملة المختارة
        this.history = this.goldData.getHistory();

        this.cdr.markForCheck();
      });
  }

  get voiceEnabled(): boolean {
    return this.accessibilityService.settings.voiceEnabled;
  }

  get isHistoryReading(): boolean {
    return this.speechReader.isReadingSection('history');
  }

  toggleReading(): void {

    if (!this.voiceEnabled) {
      return;
    }

    let text = `
      سجل أسعار الذهب التاريخية.
      تابع أسعار الذهب التاريخية في سلطنة عُمان.
      استعرض سجل أسعار الذهب لمختلف العيارات،
      وقارن التغيرات خلال الأيام السابقة.
    `;

    text += `
      سجل الأسعار اليومي.
      أسعار جرام الذهب حسب العيار.
      عدد السجلات المتاحة: ${this.history.length}.
    `;

    if (this.history.length > 0) {

      this.history.forEach((row, index) => {

        const parsedDate = new Date(String(row.date));

        const formattedDate = Number.isNaN(parsedDate.getTime())
          ? String(row.date)
          : parsedDate.toLocaleDateString('ar-OM', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC'
            });

        text += `
          السجل رقم ${index + 1}.
          التاريخ ${formattedDate}.
          سعر جرام الذهب عيار ثمانية عشر:
          ${Number(row.k18).toFixed(2)} ريال عُماني.
          سعر جرام الذهب عيار واحد وعشرين:
          ${Number(row.k21).toFixed(2)} ريال عُماني.
          سعر جرام الذهب عيار اثنين وعشرين:
          ${Number(row.k22).toFixed(2)} ريال عُماني.
          سعر جرام الذهب عيار أربعة وعشرين:
          ${Number(row.k24).toFixed(2)} ريال عُماني.
        `;
      });

    } else {

      text += `
        لا توجد بيانات تاريخية متاحة حاليًا.
      `;
    }

    text += `
      جميع الأسعار بالريال العُماني لكل جرام.
      تنبيه: الأسعار المعروضة في السجل بيانات تجريبية
      لأغراض العرض والتوضيح،
      ولا تمثل بالضرورة أسعار السوق الفعلية.
    `;

    this.speechReader.toggleSection(text, 'history');

    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.pricesSubscription.unsubscribe();
  }
}
