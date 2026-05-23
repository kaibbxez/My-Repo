import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../auth.service";

@Component({
  selector: "app-callback",
  template: "<div style=\"text-align:center;padding:80px\"><p style=\"font-size:18px\"> Đang đăng nhập...</p></div>"
})
export class CallbackComponent implements OnInit {
  constructor(
    private route:  ActivatedRoute,
    private auth:   AuthService,
    private router: Router
  ) {}
  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get("token");
    const email = this.route.snapshot.queryParamMap.get("email");
    const role  = this.route.snapshot.queryParamMap.get("role");

    console.log('[callback] token:', token ? token.slice(0,20)+'...' : 'NULL');
    console.log('[callback] email:', email);
    console.log('[callback] role:', role);
    console.log('[callback] full URL:', window.location.href);

    if (token) {
      this.auth.setToken(token);
      console.log('[callback] token saved, isLoggedIn:', this.auth.isLoggedIn());
      this.router.navigate(["/lineup"]);
    } else {
      console.log('[callback] NO TOKEN — redirecting to login');
      this.router.navigate(["/login"]);
    }
  }
}
