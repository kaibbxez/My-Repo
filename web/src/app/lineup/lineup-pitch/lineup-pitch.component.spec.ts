import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LineupPitchComponent } from './lineup-pitch.component';

describe('LineupPitchComponent', () => {
  let component: LineupPitchComponent;
  let fixture: ComponentFixture<LineupPitchComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LineupPitchComponent]
    });
    fixture = TestBed.createComponent(LineupPitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
