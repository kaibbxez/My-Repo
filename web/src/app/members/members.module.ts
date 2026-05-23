import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule, Routes } from "@angular/router";
import { AgGridModule } from "ag-grid-angular";
import { MembersListComponent } from "./members-list/members-list.component";
import { MemberFormComponent } from "./member-form/member-form.component";
import { MemberDetailComponent } from "./member-detail/member-detail.component";
import { PendingApprovalComponent } from "./pending-approval/pending-approval.component";

const routes: Routes = [
  { path: "", component: MembersListComponent },
  { path: "pending", component: PendingApprovalComponent },
];

@NgModule({
  declarations: [
    MembersListComponent,
    MemberFormComponent,
    MemberDetailComponent,
    PendingApprovalComponent,
  ],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    AgGridModule, RouterModule.forChild(routes),
  ],
})
export class MembersModule {}
