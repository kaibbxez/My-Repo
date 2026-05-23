import { Component, OnInit } from '@angular/core';
import { ApiService }        from '../../core/api.service';
import { AuthService }       from '../../auth/auth.service';

@Component({
  selector: 'app-attendance-checkin',
  templateUrl: './attendance-checkin.component.html',
  styleUrls: ['./attendance-checkin.component.scss']
})
export class AttendanceCheckinComponent implements OnInit {
  currentMatchId = '';
  attendance: any[] = [];
  checkedIn: string | null = null;
  loading = false;

  get joinCount() { return this.attendance.filter(a => a.status === 'join').length; }

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    // Lấy match ID gần nhất từ matches sheet
    this.api.getMatches().subscribe({
      next: matches => {
        if (matches.length) {
          this.currentMatchId = matches[matches.length - 1].id;
          this.loadAttendance();
        }
      },
      error: () => {}
    });
  }

  loadAttendance() {
    this.api.getAttendance(this.currentMatchId).subscribe({
      next: data => {
        this.attendance = data;
        const me = this.auth.getUser()?.email;
        const myRecord = data.find((a: any) => a.playerId === me);
        if (myRecord) this.checkedIn = myRecord.status;
      }
    });
  }

  checkin(status: string) {
    this.loading = true;
    this.api.checkin({ matchId: this.currentMatchId, status }).subscribe({
      next:  () => { this.checkedIn = status; this.loading = false; this.loadAttendance(); },
      error: err => { alert(err.error?.error || 'Lỗi điểm danh'); this.loading = false; }
    });
  }
}
