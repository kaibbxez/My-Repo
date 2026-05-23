import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LineupRandomComponent } from './lineup-random.component';

describe('LineupRandomComponent', () => {
  let component: LineupRandomComponent;
  let fixture: ComponentFixture<LineupRandomComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LineupRandomComponent]
    });
    fixture = TestBed.createComponent(LineupRandomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
