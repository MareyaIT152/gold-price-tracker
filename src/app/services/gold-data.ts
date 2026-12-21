
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

export interface KaratPrice {
  karat: string;
  price: number;
  unit: string;
}

export interface HistoryEntry {
  date: string;
  k18: number;
  k21: number;
  k22: number;
  k24: number;
}

interface GoldApiPrice {
  karat: number;
  pricePerGram: number;
  currency: string;
}

@Injectable({
  providedIn: 'root'
})
export class GoldDataService {

  private readonly apiUrl = '/api/Gold';

  todayPrices: KaratPrice[] = [];

  private pricesSubject =
    new BehaviorSubject<KaratPrice[]>([]);

  todayPrices$ = this.pricesSubject.asObservable();

  loading = true;
  error = false;

  private readonly history: HistoryEntry[] =
    this.generateHistory();

  constructor(
    private http: HttpClient
  ) {
    this.loadTodayPrices();
  }

  // Load today's gold prices from the API
  loadTodayPrices(): void {

    this.loading = true;
    this.error = false;

    this.http.get<GoldApiPrice[]>(this.apiUrl).subscribe({

      next: (data) => {

        this.todayPrices = data.map(item => ({
          karat: `${item.karat}K`,
          price: item.pricePerGram,
          unit: 'ر.ع/جرام'
        }));

        this.loading = false;
        this.error = false;

        this.pricesSubject.next(this.todayPrices);

      },

      error: (err) => {

        console.error('Failed to load gold prices:', err);

        this.loading = false;
        this.error = true;

        this.todayPrices = [];
        this.pricesSubject.next([]);

      }
    });
  }

  // Get today's prices
  getTodayPrices(): KaratPrice[] {
    return this.todayPrices;
  }

  // Get historical prices
  getHistory(): HistoryEntry[] {
    return this.history;
  }

  // Calculate gold price based on karat and weight
  calculatePrice(karat: string, weight: number): number {

    const item = this.todayPrices.find(
      p => p.karat === karat
    );

    if (!item || weight <= 0) {
      return 0;
    }

    return +(item.price * weight).toFixed(2);
  }

  // Generate sample historical data
  private generateHistory(): HistoryEntry[] {

    const data: HistoryEntry[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {

      const d = new Date(today);
      d.setDate(today.getDate() - i);

      const base = 25 + Math.random() * 10;

      data.push({
        date: d.toISOString().split('T')[0],
        k18: +base.toFixed(2),
        k21: +(base * 1.15).toFixed(2),
        k22: +(base * 1.2).toFixed(2),
        k24: +(base * 1.3).toFixed(2)
      });
    }

    return data;
  }
}
