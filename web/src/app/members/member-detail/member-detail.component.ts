  import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
  import { ApiService } from "../../core/api.service";

  @Component({
    selector: "app-member-detail",
    templateUrl: "./member-detail.component.html",
    styleUrls: ["./member-detail.component.scss"]
  })
  export class MemberDetailComponent implements OnInit {
    tab = 1;
    @Input() member: any;
    @Output() closed = new EventEmitter<void>();
    comments: any[] = [];
    financeHistory: any[] = [];
    loading = false;

    constructor(private api: ApiService) {}

    ngOnInit() {
      this.loadComments();
      this.loadFinanceHistory();
    }

    loadComments() {
      this.loading = true;
      this.api.getMemberComments(this.member.id).subscribe({
        next: (c: any[]) => { this.comments = c; this.loading = false; },
        error: () => { this.loading = false; }
      });
    }

    loadFinanceHistory() {
      // Giả lập dữ liệu tài chính, thay bằng gọi API thực tế nếu có
      this.financeHistory = [
        { date: "2024-01-10", type: "Nộp quỹ", amount: 500000, note: "Nộp quỹ tháng 1" },
        { date: "2024-02-10", type: "Nộp quỹ", amount: 500000, note: "Nộp quỹ tháng 2" },
        { date: "2024-03-05", type: "Chi tiêu", amount: -200000, note: "Ăn uống sau trận" }
      ];
    }
  }

