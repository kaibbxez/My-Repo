import { Component, OnInit } from "@angular/core";
import { ApiService }        from "../../core/api.service";

@Component({
  selector: "app-finance-dashboard",
  templateUrl: "./finance-dashboard.component.html",
  styleUrls: ["./finance-dashboard.component.scss"]
})
export class FinanceDashboardComponent implements OnInit {
  summary: any        = null;
  transactions: any[] = [];
  loading             = true;
  error               = "";

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getFinanceSummary().subscribe({
      next:  d => this.summary = d,
      error: () => {}
    });
    this.api.getFinance().subscribe({
      next:  d => { this.transactions = d; this.loading = false; },
      error: e => { this.error = e.error?.error || "Loi ket noi"; this.loading = false; }
    });
  }
}
