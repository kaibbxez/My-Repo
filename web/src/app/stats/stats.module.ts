import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { AgGridModule } from "ag-grid-angular";
import { StatsLeaderboardComponent } from "./stats-leaderboard/stats-leaderboard.component";
import { StatsPersonalComponent } from "./stats-personal/stats-personal.component";

const routes: Routes = [
  { path: "", component: StatsLeaderboardComponent },
  { path: "personal", component: StatsPersonalComponent },
];

@NgModule({
  declarations: [StatsLeaderboardComponent, StatsPersonalComponent],
  imports: [CommonModule, AgGridModule, RouterModule.forChild(routes)],
})
export class StatsModule {}
