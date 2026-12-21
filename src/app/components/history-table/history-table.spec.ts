
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { HistoryTableComponent } from './history-table';
import { GoldDataService } from '../../services/gold-data';
import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

describe('HistoryTableComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoryTableComponent],
      providers: [
        {
          provide: GoldDataService,
          useValue: {
            todayPrices$: of([]),
            getHistory: () => []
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
      .overrideComponent(HistoryTableComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HistoryTableComponent);

    expect(fixture.componentInstance).toBeTruthy();

    fixture.destroy();
  });
});
