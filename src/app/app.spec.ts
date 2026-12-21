
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AppComponent } from './app';
import { GoldDataService } from './services/gold-data';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        {
          provide: GoldDataService,
          useValue: {
            todayPrices$: of([]),
            loading: false,
            error: false
          }
        }
      ]
    })
      .overrideComponent(AppComponent, {
        set: {
          template: '',
          imports: []
        }
      })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);

    expect(fixture.componentInstance).toBeTruthy();

    fixture.destroy();
  });
});
