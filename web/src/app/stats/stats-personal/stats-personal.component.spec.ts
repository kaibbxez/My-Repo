import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatsPersonalComponent } from './stats-personal.component';

describe('StatsPersonalComponent', () => {
  let component: StatsPersonalComponent;
  let fixture: ComponentFixture<StatsPersonalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StatsPersonalComponent]
    });
    fixture = TestBed.createComponent(StatsPersonalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
