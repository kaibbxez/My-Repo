import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatsLeaderboardComponent } from './stats-leaderboard.component';

describe('StatsLeaderboardComponent', () => {
  let component: StatsLeaderboardComponent;
  let fixture: ComponentFixture<StatsLeaderboardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StatsLeaderboardComponent]
    });
    fixture = TestBed.createComponent(StatsLeaderboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
