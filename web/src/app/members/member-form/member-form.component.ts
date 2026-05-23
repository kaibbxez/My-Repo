import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ApiService } from "../../core/api.service";
import { AuthService } from "../../auth/auth.service";

@Component({
  selector: "app-member-form",
  templateUrl: "./member-form.component.html",
  styleUrls: ["./member-form.component.scss"]
})
export class MemberFormComponent implements OnInit {
  @Input() member: any = null;
  @Input() isAdminMode  = false;   // true = Administrator
  @Input() isManagerMode = false;  // true = Manager (thêm/sửa nhưng không gán quyền/chức danh)
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  form!: FormGroup;
  saving = false;
  submitted = false;
  error = "";

  canComment = false;
  comments: any[] = [];
  newComment = "";
  loadingComments = false;
  savingComment = false;

  positions = [
    { value: "FWD", label: "Tiền đạo", color: "#dc2626" },
    { value: "MID", label: "Tiền vệ",  color: "#d97706" },
    { value: "DEF", label: "Trung vệ", color: "#2563eb" },
    { value: "GK",  label: "Thủ môn",  color: "#111827" }
  ];
  roles = [
    { value: "admin",   label: "Administrator" },
    { value: "manager", label: "Manager" },
    { value: "member",  label: "Thành viên" }
  ];
  titles = [
    "", "Chủ tịch", "Trưởng ban Kinh tế", "Trưởng ban Kiểm tra",
    "Ban công đức", "Đội trưởng", "Đội phó"
  ];
  statuses = [
    { value: "active",   label: "Hoạt động" },
    { value: "inactive", label: "Ít hoạt động" },
    { value: "banned",   label: "Bị ban" },
    { value: "deleted",  label: "Đã xóa" }
  ];

  constructor(private fb: FormBuilder, private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.form = this.fb.group({
      name:        [this.member?.name        || "", Validators.required],
      email:       [this.member?.email       || "", [Validators.required, Validators.email]],
      title:       [this.member?.title       || ""],
      phone:       [this.member?.phone       || ""],
      position:    [this.member?.position    || ""],
      rating:      [this.member?.rating      || 70, [Validators.min(50), Validators.max(99)]],
      joined_date: [this.toInputDate(this.member?.joined_date || "")],
      role:        [this.member?.role        || "member"],
      status:      [this.member?.status      || "active"],
      avatarUrl:   [this.member?.avatarUrl   || ""],
    });
    const role = this.auth.getRole();
    this.canComment = role === "admin" || role === "manager";
    if (this.isEdit && this.canComment) this.loadComments();
  }

  loadComments() {
    this.loadingComments = true;
    this.api.getMemberComments(this.member.id).subscribe({
      next: (c: any[]) => { this.comments = c; this.loadingComments = false; },
      error: () => { this.loadingComments = false; }
    });
  }

  addComment() {
    if (!this.newComment.trim()) return;
    this.savingComment = true;
    this.api.addComment(this.member.id, this.newComment).subscribe({
      next:  () => { this.newComment = ""; this.savingComment = false; this.loadComments(); },
      error: (e: any) => { alert(e.error?.error || "Lỗi lưu ghi chú"); this.savingComment = false; }
    });
  }

  get isEdit() { return !!this.member; }

  /** Hiển thị lỗi: khi đã chạm vào ô hoặc sau khi nhấn submit */
  err(field: string, type?: string): boolean {
    const c = this.form.get(field);
    if (!c || !(c.touched || this.submitted)) return false;
    return type ? c.hasError(type) : c.invalid;
  }

  isPositionSelected(pos: string): boolean {
    const val = this.form.get('position')?.value || '';
    return val.split(',').map((v: string) => v.trim()).filter(Boolean).includes(pos);
  }

  togglePosition(pos: string): void {
    const val = this.form.get('position')?.value || '';
    const arr = val.split(',').map((v: string) => v.trim()).filter(Boolean);
    const idx = arr.indexOf(pos);
    if (idx === -1) arr.push(pos);
    else arr.splice(idx, 1);
    this.form.get('position')?.setValue(arr.join(','));
    this.form.get('position')?.markAsTouched();
  }

  submit() {
    this.submitted = true;
    Object.values(this.form.controls).forEach(c => c.markAsTouched());
    if (this.form.invalid) return;
    this.saving = true;
    this.error = "";
    const data = this.form.getRawValue();
    const call = this.isEdit ? this.api.updateMember(this.member.id, data) : this.api.createMember(data);
    call.subscribe({
      next:  () => { this.saving = false; this.saved.emit(); },
      error: (e: any) => { this.error = e.error?.error || "Lỗi lưu thông tin"; this.saving = false; }
    });
  }

  /** Chuyển yyyy-MM-dd hoặc dd/MM/yyyy về yyyy-MM-dd cho input[type=date] */
  private toInputDate(val: string): string {
    if (!val) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    const m = val.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    return '';
  }
}
