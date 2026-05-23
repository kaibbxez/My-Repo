import { Component, OnInit } from '@angular/core';
import { ApiService }        from '../../core/api.service';
import { ColDef, GridReadyEvent } from 'ag-grid-community';

@Component({
  selector: 'app-stats-leaderboard',
  template: `
    <div class="page">
      <div class="page-header">
        <h2>🏆 Bảng xếp hạng</h2>
        <span class="badge" *ngIf="players.length">
          {{players.length}} cầu thủ
        </span>
      </div>

      <div *ngIf="loading" class="loading">Đang tải dữ liệu...</div>
      <div *ngIf="error"   class="error">{{error}}</div>

      <div *ngIf="!loading && players.length" class="grid-wrap ag-theme-alpine">
        <ag-grid-angular
          style="width:100%"
          [rowData]="players"
          [columnDefs]="colDefs"
          [defaultColDef]="defaultColDef"
          [pagination]="true"
          [paginationPageSize]="15"
          [domLayout]="'autoHeight'"
          (gridReady)="onGridReady($event)">
        </ag-grid-angular>
      </div>
    </div>
  `,
  styles: [`
    .badge { background:#E6F1FB; color:#185FA5;
             padding:3px 10px; border-radius:12px; font-size:12px; }
    .rating-cell { background:#185FA5; color:#fff; padding:2px 8px;
                   border-radius:10px; font-size:12px; display:inline-block; }
  `]
})
export class StatsLeaderboardComponent implements OnInit {
  players:    any[] = [];
  loading           = true;
  error             = '';

  colDefs: ColDef[] = [
    {
      headerName: '#',
      valueGetter: 'node.rowIndex + 1',
      width: 60, sortable: false, filter: false,
    },
    { headerName: 'Cầu thủ',   field: 'name',    flex: 2, filter: true },
    { headerName: 'Vị trí',    field: 'position', width: 90, filter: true },
    { headerName: '⚽ Bàn thắng', field: 'goals',   width: 110, sort: 'desc' },
    { headerName: '🎯 Kiến tạo', field: 'assists',  width: 110 },
    { headerName: '🟨 Thẻ vàng', field: 'yellow',   width: 110 },
    { headerName: '🟥 Thẻ đỏ',  field: 'red',      width: 100 },
    {
      headerName: '⭐ Rating', field: 'rating', width: 100,
      cellRenderer: (p: any) =>
        `<span class="rating-cell">${p.value}</span>`,
    },
  ];

  defaultColDef: ColDef = {
    sortable:  true,
    resizable: true,
    filter:    false,
  };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getLeaderboard().subscribe({
      next:  data => { this.players = data; this.loading = false; },
      error: err  => {
        this.error   = err.error?.error || 'Lỗi kết nối API';
        this.loading = false;
      }
    });
  }

  onGridReady(params: GridReadyEvent) {
    params.api.sizeColumnsToFit();
  }
}
