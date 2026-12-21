
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CalculatorComponent } from './calculator';
import { GoldDataService } from '../../services/gold-data';
import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

describe('CalculatorComponent', () => {
  let component: CalculatorComponent;
  let fixture: ComponentFixture<CalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculatorComponent],
      providers: [
        {
          provide: GoldDataService,
          useValue: {
            todayPrices$: of([]),
            loading: false,
            error: false,
            calculatePrice: () => 0
          }
        },
        {
          provide: AccessibilityService,
          useValue: {
            settings: {
              voiceEnabled: false
            }
          }
        },
        {
          provide: SpeechReaderService,
          useValue: {
            isReadingSection: () => false,
            toggleSection: () => {},
            speak: () => {},
            stop: () => {}
          }
        }
      ]
    })
      .overrideComponent(CalculatorComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents();

    fixture = TestBed.createComponent(CalculatorComponent);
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

  it('should use zero as the default weight', () => {
    expect(component.weight).toBe(0);
  });

  it('should contain the four supported karats', () => {
    expect(component.karats).toEqual([
      '18K',
      '21K',
      '22K',
      '24K'
    ]);
  });
});
