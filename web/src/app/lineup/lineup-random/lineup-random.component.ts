import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-lineup-random',
  template: `
    <div class="lineup-container">
      <div class="controls">
        <input [(ngModel)]="matchId" placeholder="Match ID" class="input"/>
        <select [(ngModel)]="formation" class="select">
          <option *ngFor="let f of formations" [value]="f">{{f}}</option>
        </select>
        <button (click)="randomize()" [disabled]="loading" class="btn-primary">
          {{ loading ? 'Đang chia...' : '⚡ Random chia đội' }}
        </button>
      </div>

      <div *ngIf="error" class="error">{{error}}</div>

      <div *ngIf="result" class="result">
        <div class="score-bar">
          <span class="a">Đội Xanh {{result.ratingA}}</span>
          <span class="vs">vs</span>
          <span class="b">Đội Đỏ {{result.ratingB}}</span>
        </div>
        <app-lineup-pitch
          [teamA]="result.teamA"
          [teamB]="result.teamB"
          [formation]="formation">
        </app-lineup-pitch>
      </div>
    </div>
  `
})
export class LineupRandomComponent {
  matchId:   string = '';
  formation: string = '4-3-3';
  formations = ['4-3-3', '4-4-2', '3-4-3', '4-2-3-1'];
  loading   = false;
  error     = '';
  result: any = null;

  constructor(private api: ApiService) {}

  randomize() {
    if (!this.matchId) { this.error = 'Nhập Match ID'; return; }
    this.loading = true;
    this.error   = '';
    this.api.randomLineup({ matchId: this.matchId, formation: this.formation })
      .subscribe({
        next:  r => { this.result = r; this.loading = false; },
        error: e => { this.error = e.error?.error || 'Lỗi'; this.loading = false; },
      });
  }
}
