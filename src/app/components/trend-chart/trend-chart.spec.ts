
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { TrendChartComponent } from './trend-chart';
import { GoldDataService } from '../../services/gold-data';
import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

describe('TrendChartComponent', () => {
  let component: TrendChartComponent;
  let fixture: ComponentFixture<TrendChartComponent>;

  const history = [
    {
      date: '2026-12-19',
      k18: 25,
      k21: 30,
      k22: 32,
      k24: 35
    },
    {
      date: '2026-12-20',
      k18: 26,
      k21: 31,
      k22: 33,
      k24: 36
    },
    {
      date: '2026-12-21',
      k18: 27,
      k21: 32,
      k22: 34,
      k24: 37
    }
  ];

  const pricesSubject = new BehaviorSubject<any[]>([]);

  const goldServiceMock = {
    todayPrices$: pricesSubject.asObservable(),
    getHistory: () => history
  };

  const accessibilityServiceMock = {
    settings: {
      voiceEnabled: false
    }
  };

  const speechReaderMock = {
    isReadingSection: () => false,
    toggleSection: () => {},
    stop: () => {}
  };

  beforeEach(async () => {
    pricesSubject.next([]);

    await TestBed.configureTestingModule({
      imports: [TrendChartComponent],
      providers: [
        {
          provide: GoldDataService,
          useValue: goldServiceMock
        },
        {
          provide: AccessibilityService,
          useValue: accessibilityServiceMock
        },
        {
          provide: SpeechReaderService,
          useValue: speechReaderMock
        }
      ]
    })
      .overrideComponent(TrendChartComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(TrendChartComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use 21K as the default karat', () => {
    expect(component.selectedKarat).toBe('21K');
  });

  it('should contain the four supported karats', () => {
    expect(component.karats).toEqual([
      '18K',
      '21K',
      '22K',
      '24K'
    ]);
  });

  it('should load historical data and calculate chart values', () => {
    expect(component.history.length).toBe(3);
    expect(component.prices).toEqual([30, 31, 32]);
    expect(component.currentPrice).toBe(32);
    expect(component.highestPrice).toBe(32);
    expect(component.lowestPrice).toBe(30);
    expect(component.previousPrice).toBe(31);
    expect(component.change).toBe(1);
  });

  it('should update the chart when another karat is selected', () => {
    component.selectKarat('18K');

    expect(component.selectedKarat).toBe('18K');
    expect(component.prices).toEqual([25, 26, 27]);
    expect(component.currentPrice).toBe(27);
  });

  it('should generate SVG points for the chart', () => {
    expect(component.svgPoints.length).toBeGreaterThan(0);
    expect(component.areaPoints.length).toBeGreaterThan(0);
  });

  it('should reset chart values when there is no price history', () => {
    component.history = [];
    component.updateChart();

    expect(component.prices).toEqual([]);
    expect(component.currentPrice).toBe(0);
    expect(component.highestPrice).toBe(0);
    expect(component.lowestPrice).toBe(0);
    expect(component.svgPoints).toBe('');
    expect(component.areaPoints).toBe('');
  });
});
