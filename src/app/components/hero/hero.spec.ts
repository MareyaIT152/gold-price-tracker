
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { HeroComponent } from './hero';
import { GoldDataService } from '../../services/gold-data';
import { AccessibilityService } from '../../services/accessibility.service';
import { SpeechReaderService } from '../../services/speech-reader.service';

describe('HeroComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroComponent],
      providers: [
        {
          provide: GoldDataService,
          useValue: {
            todayPrices$: of([]),
            loading: false,
            error: false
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
      .overrideComponent(HeroComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HeroComponent);

    expect(fixture.componentInstance).toBeTruthy();

    fixture.destroy();
  });
});
