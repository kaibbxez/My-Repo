import { Component, Input, OnChanges } from '@angular/core';

interface Player { id: string; name: string; rating: number; position: string; }

@Component({
  selector: 'app-lineup-pitch',
  template: `
    <div class="pitch-wrap">
      <svg viewBox="0 0 400 560" class="pitch-svg">
        <!-- Sân cỏ -->
        <rect width="400" height="560" fill="#2d8a4e" rx="8"/>
        <line x1="20" y1="280" x2="380" y2="280" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
        <circle cx="200" cy="280" r="50" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
        <rect x="120" y="20"  width="160" height="80" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
        <rect x="120" y="460" width="160" height="80" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>

        <!-- Đội A (xanh) -->
        <g *ngFor="let p of positionsA">
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="18"
            fill="#1a6bb5" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>
          <text [attr.x]="p.x" [attr.y]="p.y+1"
            text-anchor="middle" dominant-baseline="middle"
            fill="white" font-size="9" font-family="Arial">
            {{p.player.name | slice:0:8}}
          </text>
          <text [attr.x]="p.x" [attr.y]="p.y+14"
            text-anchor="middle" fill="rgba(255,255,255,0.8)"
            font-size="8" font-family="Arial">
            {{p.player.rating}}
          </text>
        </g>

        <!-- Đội B (đỏ) -->
        <g *ngFor="let p of positionsB">
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="18"
            fill="#c0392b" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>
          <text [attr.x]="p.x" [attr.y]="p.y+1"
            text-anchor="middle" dominant-baseline="middle"
            fill="white" font-size="9" font-family="Arial">
            {{p.player.name | slice:0:8}}
          </text>
          <text [attr.x]="p.x" [attr.y]="p.y+14"
            text-anchor="middle" fill="rgba(255,255,255,0.8)"
            font-size="8" font-family="Arial">
            {{p.player.rating}}
          </text>
        </g>
      </svg>

      <div class="rating-bar">
        <span class="team-a">Đội Xanh: {{ratingA}}</span>
        <span class="diff">Δ{{ratingDiff}}</span>
        <span class="team-b">Đội Đỏ: {{ratingB}}</span>
      </div>
    </div>
  `,
  styleUrls: ['./lineup-pitch.component.scss']
})
export class LineupPitchComponent implements OnChanges {
  @Input() teamA: Player[] = [];
  @Input() teamB: Player[] = [];
  @Input() formation = '4-3-3';

  positionsA: any[] = [];
  positionsB: any[] = [];
  ratingA = 0;
  ratingB = 0;
  ratingDiff = 0;

  // Formation rows: số người mỗi hàng từ thủ môn → tiền đạo
  private FORMATIONS: Record<string, number[]> = {
    '4-3-3': [1, 4, 3, 3],
    '4-4-2': [1, 4, 4, 2],
    '3-4-3': [1, 3, 4, 3],
    '4-2-3-1': [1, 4, 2, 3, 1],
  };

  ngOnChanges() {
    this.positionsA  = this.calcPositions(this.teamA, false);
    this.positionsB  = this.calcPositions(this.teamB, true);
    this.ratingA     = this.teamA.reduce((s, p) => s + p.rating, 0);
    this.ratingB     = this.teamB.reduce((s, p) => s + p.rating, 0);
    this.ratingDiff  = Math.abs(this.ratingA - this.ratingB);
  }

  calcPositions(players: Player[], flip: boolean) {
    const rows   = this.FORMATIONS[this.formation] || [1, 4, 3, 3];
    const result: any[] = [];
    let   idx    = 0;
    const total  = rows.length;

    rows.forEach((count, ri) => {
      const topPct = 5 + (ri / (total - 1)) * 88;
      const y      = flip ? 560 - (topPct / 100) * 560 : (topPct / 100) * 560;

      for (let ci = 0; ci < count; ci++) {
        if (!players[idx]) break;
        const x = 40 + (ci / Math.max(count - 1, 1)) * 320;
        result.push({ x, y, player: players[idx++] });
      }
    });
    return result;
  }
}
