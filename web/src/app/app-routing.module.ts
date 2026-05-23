import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './auth/auth.guard';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'members',
    canActivate: [AuthGuard],
    loadChildren: () => import('./members/members.module').then(m => m.MembersModule)
  },
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: 'finance',    loadChildren: () => import('./finance/finance.module').then(m => m.FinanceModule) },
      { path: 'attendance', loadChildren: () => import('./attendance/attendance.module').then(m => m.AttendanceModule) },
      { path: 'stats',      loadChildren: () => import('./stats/stats.module').then(m => m.StatsModule) },
      { path: 'lineup',     loadChildren: () => import('./lineup/lineup.module').then(m => m.LineupModule) },
      { path: '',           redirectTo: 'lineup', pathMatch: 'full' },
    ]
  },
  { path: '**', redirectTo: 'auth/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
