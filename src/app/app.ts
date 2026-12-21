import {
  Component,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import { HeaderComponent } from './components/header/header';
import { HeroComponent } from './components/hero/hero';
import { PriceCardComponent } from './components/price-card/price-card';
import { CalculatorComponent } from './components/calculator/calculator';
import { TrendChartComponent } from './components/trend-chart/trend-chart';
import { HistoryTableComponent } from './components/history-table/history-table';
import { FooterComponent } from './components/footer/footer';

import {
  GoldDataService,
  KaratPrice
} from './services/gold-data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    HeroComponent,
    PriceCardComponent,
    CalculatorComponent,
    TrendChartComponent,
    HistoryTableComponent,
    FooterComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnDestroy {

  todayPrices: KaratPrice[] = [];

  loading = true;
  error = false;

  private pricesSubscription: Subscription;

  constructor(
    private goldService: GoldDataService,
    private cdr: ChangeDetectorRef
  ) {

    this.pricesSubscription =
      this.goldService.todayPrices$.subscribe(prices => {

        this.todayPrices = prices;
        this.loading = this.goldService.loading;
        this.error = this.goldService.error;

        this.cdr.markForCheck();

      });
  }

  ngOnDestroy(): void {
    this.pricesSubscription.unsubscribe();
  }
}
