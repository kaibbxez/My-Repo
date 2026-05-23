import { NgModule }      from "@angular/core";
import { CommonModule }  from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { AgGridModule }  from 'ag-grid-angular';
import { FinanceDashboardComponent } from "./finance-dashboard/finance-dashboard.component";

const routes: Routes = [
  { path: "", component: FinanceDashboardComponent },
];

@NgModule({
  declarations: [FinanceDashboardComponent],
  imports: [CommonModule, AgGridModule, RouterModule.forChild(routes)]
})
export class FinanceModule {}
