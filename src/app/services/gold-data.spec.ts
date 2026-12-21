
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { GoldDataService } from './gold-data';

describe('GoldDataService', () => {
  let service: GoldDataService;
  let httpMock: HttpTestingController;

  const apiResponse = [
    {
      karat: 24,
      pricePerGram: 34,
      currency: 'OMR'
    },
    {
      karat: 22,
      pricePerGram: 31.2,
      currency: 'OMR'
    },
    {
      karat: 21,
      pricePerGram: 29.8,
      currency: 'OMR'
    },
    {
      karat: 18,
      pricePerGram: 25.5,
      currency: 'OMR'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(GoldDataService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    const request = httpMock.expectOne('/api/Gold');

    expect(service).toBeTruthy();

    request.flush(apiResponse);
  });

  it('should load and map gold prices from the API', () => {
    const request = httpMock.expectOne('/api/Gold');

    expect(request.request.method).toBe('GET');

    request.flush(apiResponse);

    expect(service.loading).toBe(false);
    expect(service.error).toBe(false);

    expect(service.todayPrices).toEqual([
      {
        karat: '24K',
        price: 34,
        unit: 'ر.ع/جرام'
      },
      {
        karat: '22K',
        price: 31.2,
        unit: 'ر.ع/جرام'
      },
      {
        karat: '21K',
        price: 29.8,
        unit: 'ر.ع/جرام'
      },
      {
        karat: '18K',
        price: 25.5,
        unit: 'ر.ع/جرام'
      }
    ]);
  });

  it('should calculate the gold price based on karat and weight', () => {
    const request = httpMock.expectOne('/api/Gold');

    request.flush(apiResponse);

    expect(service.calculatePrice('21K', 2)).toBe(59.6);
    expect(service.calculatePrice('24K', 1)).toBe(34);
  });

  it('should return zero for an unsupported karat or invalid weight', () => {
    const request = httpMock.expectOne('/api/Gold');

    request.flush(apiResponse);

    expect(service.calculatePrice('14K', 2)).toBe(0);
    expect(service.calculatePrice('21K', 0)).toBe(0);
    expect(service.calculatePrice('21K', -1)).toBe(0);
  });
});
