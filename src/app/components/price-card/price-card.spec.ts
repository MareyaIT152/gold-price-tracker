
import { TestBed } from '@angular/core/testing';
import { PriceCardComponent } from './price-card';

describe('PriceCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PriceCardComponent]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PriceCardComponent);

    expect(fixture.componentInstance).toBeTruthy();

    fixture.destroy();
  });
});
