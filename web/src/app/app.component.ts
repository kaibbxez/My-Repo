import { Component, OnInit } from '@angular/core';
import { Router }            from '@angular/router';
import { AuthService }       from './auth/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <nav class="navbar" *ngIf="isLoggedIn">
      <div class="nav-logo">
        <img src="assets/fc.png" alt="BSDC"/>
        <div class="nav-logo-text">
          <span class="nav-logo-name">BSDC</span>
          <span class="nav-logo-sub">Football Club</span>
        </div>
      </div>
      <div class="nav-links">
        <a routerLink="/members"    routerLinkActive="active">Thành viên</a>
        <a routerLink="/lineup"     routerLinkActive="active">Đội hình</a>
        <a routerLink="/attendance" routerLinkActive="active">Điểm danh</a>
        <a routerLink="/stats"      routerLinkActive="active">Thống kê</a>
        <a routerLink="/finance"    routerLinkActive="active">Tài chính</a>
      </div>
      <div class="nav-user">
        <div class="nav-avatar">{{ (userName || '').charAt(0).toUpperCase() }}</div>
        <span class="username">{{ userName }}</span>
        <span class="role" [class.admin]="role==='admin'" [class.manager]="role==='manager'">
          {{ role==='admin' ? 'Administrator' : role==='manager' ? 'Manager' : 'Member' }}
        </span>
        <button (click)="logout()">Đăng xuất</button>
      </div>
    </nav>
    <main [class.has-nav]="isLoggedIn">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    * { box-sizing: border-box; margin: 0; padding: 0; }

    .navbar {
      display: flex; align-items: center;
      justify-content: space-between;
      background: #006b68;
      padding: 0 24px; height: 60px;
      position: sticky; top: 0; z-index: 100;
      box-shadow: 0 2px 12px rgba(0,0,0,.15);
      border-bottom: 3px solid #fdb71a;
    }
    .nav-logo {
      display: flex; align-items: center; gap: 10px; text-decoration: none;
    }
    .nav-logo img { height: 44px; width: auto; }
    .nav-logo-text {
      display: flex; flex-direction: column; line-height: 1.1;
    }
    .nav-logo-name {
      font-size: 15px; font-weight: 800; color: #fff; letter-spacing: 1px;
    }
    .nav-logo-sub {
      font-size: 9px; color: #fdb71a; letter-spacing: 2px; font-weight: 600;
      text-transform: uppercase;
    }
    .nav-links  { display: flex; gap: 2px; }
    .nav-links a {
      color: rgba(255,255,255,.85); text-decoration: none;
      padding: 8px 14px; border-radius: 6px; font-size: 13px;
      font-weight: 500; transition: background .15s, color .15s;
    }
    .nav-links a:hover { background: rgba(255,255,255,.15); color: #fff; }
    .nav-links a.active {
      background: rgba(255,255,255,.2); color: #fff;
      border-bottom: 2px solid #fdb71a;
    }
    .nav-user { display: flex; align-items: center; gap: 10px; font-size: 12px; }
    .nav-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: #fdb71a; color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 700;
    }
    .username  { color: rgba(255,255,255,.9); font-weight: 500; }
    .role {
      background: rgba(255,255,255,.2); padding: 3px 10px;
      border-radius: 20px; font-size: 11px; color: #fff; font-weight: 600;
    }
    .role.admin  { background: #fdb71a; color: #fff; }
    .role.manager   { background: #7C3AED; color: #fff; }
    button {
      padding: 6px 14px; border-radius: 6px;
      border: 1.5px solid rgba(255,255,255,.5);
      background: transparent; color: #fff;
      font-size: 12px; cursor: pointer; font-weight: 500;
      transition: background .15s;
    }
    button:hover { background: rgba(255,255,255,.15); }
    main { min-height: calc(100vh - 63px); background: #F9FAFB; }
    main.has-nav { padding: 24px; max-width: 1280px; margin: 0 auto; }

    @media (max-width: 768px) {
      .nav-links a { padding: 8px 10px; font-size: 12px; }
      main.has-nav { padding: 16px; }
    }
  `]
})
export class AppComponent implements OnInit {
  isLoggedIn = false;
  role       = '';
  userName   = '';

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.checkAuth();
    this.router.events.subscribe(() => this.checkAuth());
  }

  checkAuth() {
    this.isLoggedIn = this.auth.isLoggedIn();
    if (this.isLoggedIn) {
      const user    = this.auth.getUser();
      this.userName = user?.name || user?.email || '';
      this.role     = user?.role || '';
    }
  }

  logout() {
    this.auth.clearToken();
    this.router.navigate(['/auth/login']);
  }
}

