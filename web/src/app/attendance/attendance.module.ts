import { NgModule }     from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { AttendanceCheckinComponent } from "./attendance-checkin/attendance-checkin.component";

const routes: Routes = [
  { path: "", component: AttendanceCheckinComponent },
];

@NgModule({
  declarations: [AttendanceCheckinComponent],
  imports: [CommonModule, RouterModule.forChild(routes)]
})
export class AttendanceModule {}
