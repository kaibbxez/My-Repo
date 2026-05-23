import { Component } from '@angular/core';

@Component({
  selector: 'app-lineup',
  template: `
    <h2>Đội hình ra sân</h2>
    <svg width="400" height="600" viewBox="0 0 400 600" style="background: #4caf50; border-radius: 20px;">
      <!-- Sân bóng -->
      <rect x="0" y="0" width="400" height="600" rx="20" fill="#388e3c" />
      <rect x="50" y="50" width="300" height="500" rx="10" fill="#43a047" />
      <!-- Vạch giữa sân -->
      <line x1="200" y1="50" x2="200" y2="550" stroke="#fff" stroke-width="2" />
      <circle cx="200" cy="300" r="60" stroke="#fff" stroke-width="2" fill="none" />
      <circle cx="200" cy="300" r="5" fill="#fff" />
      <!-- Khung thành trên -->
      <rect x="150" y="50" width="100" height="30" fill="none" stroke="#fff" stroke-width="2" />
      <!-- Khung thành dưới -->
      <rect x="150" y="520" width="100" height="30" fill="none" stroke="#fff" stroke-width="2" />
      <!-- Ví dụ cầu thủ (có thể render động từ dữ liệu) -->
      <circle cx="200" cy="500" r="15" fill="#fff" stroke="#1976d2" stroke-width="3" />
      <text x="200" y="495" text-anchor="middle" fill="#1976d2" font-size="14">GK</text>
    </svg>
    <p>Thay thế vị trí cầu thủ bằng dữ liệu thực tế từ API.</p>
  `
})
export class LineupComponent {}
