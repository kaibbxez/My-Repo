import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private TOKEN_KEY = 'clb_token';

  setToken(token: string) { sessionStorage.setItem(this.TOKEN_KEY, token); }
  getToken(): string | null { return sessionStorage.getItem(this.TOKEN_KEY); }
  clearToken() { sessionStorage.removeItem(this.TOKEN_KEY); }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const { exp } = jwtDecode<{ exp: number }>(token);
      return Date.now() / 1000 < exp;
    } catch { return false; }
  }

  getUser() {
    const token = this.getToken();
    if (!token) return null;
    return jwtDecode<{ email: string; name: string; role: string }>(token);
  }

  // admin  = Administrator (toàn quyền)
  // manager = Manager (quyền quản lý tài chính, điểm danh, lineup)
  // member  = Thành viên thường
  isAdmin():    boolean { return this.getRole() === "admin"; }
  isManager():  boolean { return ["admin", "manager"].includes(this.getRole()); }
  isTreasurer(): boolean { return ["admin", "manager"].includes(this.getRole()); }
  getRole():    string  { return this.getUser()?.role || ""; }

  login() {
    window.location.href = `${environment.apiUrl}/auth/google`;
  }

  logout() { this.clearToken(); }
}
