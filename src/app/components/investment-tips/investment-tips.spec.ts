import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InvestmentTips } from './investment-tips';

describe('InvestmentTips', () => {
  let component: InvestmentTips;
  let fixture: ComponentFixture<InvestmentTips>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvestmentTips],
    }).compileComponents();

    fixture = TestBed.createComponent(InvestmentTips);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
