import { NgModule }     from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule }  from "@angular/forms";
import { RouterModule, Routes } from "@angular/router";
import { LineupRandomComponent } from "./lineup-random/lineup-random.component";
import { LineupPitchComponent }  from "./lineup-pitch/lineup-pitch.component";

const routes: Routes = [
  { path: "", component: LineupRandomComponent },
];

@NgModule({
  declarations: [LineupRandomComponent, LineupPitchComponent],
  imports: [CommonModule, FormsModule, RouterModule.forChild(routes)]
})
export class LineupModule {}
