import { Component } from "@angular/core";

@Component({
  selector: "app-pending-approval",
  template: `
    <div style="display:flex;justify-content:center;align-items:center;min-height:100vh;background:#F9FAFB;padding:20px">
      <div style="background:#fff;padding:48px 44px;border-radius:20px;text-align:center;max-width:400px;width:100%;box-shadow:0 8px 32px rgba(0,0,0,.12);border-top:5px solid #fdb71a">
        <img src="assets/fc.png" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-bottom:16px"/>
        <h2 style="font-size:22px;font-weight:700;color:#006b68;margin-bottom:12px">Cho phe duyet</h2>
        <p style="font-size:14px;color:#6B7280;margin-bottom:8px;line-height:1.6">Email cua ban chua co trong danh sach CLB.</p>
        <p style="font-size:14px;color:#6B7280;margin-bottom:20px;line-height:1.6">Vui long lien he <strong style="color:#006b68">admin CLB</strong> de duoc them vao.</p>
        <a href="/auth/login" style="display:inline-block;padding:12px 28px;background:#006b68;color:#fff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600">Quay lai dang nhap</a>
      </div>
    </div>
  `
})
export class PendingApprovalComponent {}
