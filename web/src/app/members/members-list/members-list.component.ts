import { Component, OnInit, NgZone } from "@angular/core";
import { ApiService } from "../../core/api.service";
import { AuthService } from "../../auth/auth.service";
import { ColDef, GridReadyEvent, GridApi } from "ag-grid-community";

@Component({
  selector: "app-members-list",
  templateUrl: "./members-list.component.html",
  styleUrls: ["./members-list.component.scss"]
})
export class MembersListComponent implements OnInit {
  members: any[] = [];
  loading = true;
  error = "";
  showForm = false;
  selectedMember: any = null;
  isadmin    = false;
  ismanager  = false;
  canComment = false;
  currentUserEmail = "";
  colDefs: ColDef[] = [];
  private gridApi!: GridApi;

  // Quick-note modal
  noteTarget: any = null;
  noteText = "";
  noteComments: any[] = [];
  loadingNoteComments = false;
  savingNote = false;

  defaultColDef: ColDef = { sortable: true, resizable: true, filter: true };

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private zone: NgZone
  ) {}

  ngOnInit() {
    const role = this.auth.getRole();
    this.isadmin    = role === "admin";
    this.ismanager  = role === "manager";
    this.canComment = this.isadmin || this.ismanager;
    const user = this.auth.getUser();
    this.currentUserEmail = user?.email || "";
    this.buildColDefs();
    this.load();

    (window as any)._ma = (action: string, id: string) => {
      this.zone.run(() => {
        const m = this.members.find(x => x.id === id);
        if (!m) return;
        if (action === "edit")   { this.selectedMember = m; this.showForm = true; }
        if (action === "detail") { this.selectedMember = m; this.showForm = false; }
        if (action === "delete") this.deleteMember(m);
        if (action === "note")   { this.openNote(m); }
      });
    };
  }

  private positionBadge(value: any): string {
    if (!value) return '';
    const posArr = (Array.isArray(value) ? value : String(value).split(","))
      .map((v: string) => v.trim()).filter(Boolean);
    const map: any = {
      FWD: { label: "Tiền đạo", color: "#dc2626" },
      MID: { label: "Tiền vệ",  color: "#d97706" },
      DEF: { label: "Trung vệ", color: "#2563eb" },
      GK:  { label: "Thủ môn",  color: "#111827" }
    };
    return posArr.map((k: string) => {
      const d = map[k] || { label: k, color: "#6b7280" };
      return `<span style="background:${d.color};color:#fff;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;display:inline-block;margin:2px 3px 2px 0;white-space:nowrap">${d.label}</span>`;
    }).join("");
  }

  private formatDate(value: any): string {
    if (!value) return '';
    const d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  }

  buildColDefs() {
    const isAdmin    = this.isadmin;
    const isManager  = this.ismanager;
    const canComment = this.canComment;
    const currentEmail = this.currentUserEmail;

    const cols: ColDef[] = [
      { headerName: "ID", field: "id", width: 80 },
      {
        headerName: "Thành viên", field: "name", flex: 2, minWidth: 220,
        cellRenderer: (p: any) => {
          const src = p.data.avatarUrl || "assets/fc.png";
          const av = `<img src="${src}" onerror="this.src='assets/fc.png'" style="width:36px;height:36px;border-radius:50%;object-fit:cover;margin-right:10px;flex-shrink:0;border:2px solid #E6F4F4">`;
          const title = p.data.title ? `<div style="font-size:12px;font-weight:700;color:#006b68;line-height:1.3">${p.data.title}</div>` : '';
          const name  = `<div style="font-size:13px;font-weight:600;color:#111827;line-height:1.3">${p.data.name}</div>`;
          const phone = p.data.phone ? `<div style="font-size:11px;color:#6B7280;line-height:1.2">${p.data.phone}</div>` : '';
          const email = `<div style="font-size:11px;color:#9CA3AF;line-height:1.2">${p.data.email}</div>`;
          return `<div style="display:flex;align-items:center;height:100%">${av}<div style="overflow:hidden">${title}${name}${phone}${email}</div></div>`;
        }
      },
      {
        headerName: "Vị trí thi đấu", field: "position", width: 200,
        autoHeight: true,
        cellRenderer: (p: any) => `<div style="white-space:normal;padding:6px 0;line-height:1.8">${this.positionBadge(p.value)}</div>`
      },
      { headerName: "Điểm", field: "rating", width: 80, sort: "desc" },
      {
        headerName: "Ngày gia nhập", field: "joined_date", width: 130,
        cellRenderer: (p: any) => this.formatDate(p.value)
      }
    ];

    if (isAdmin || isManager) {
      cols.push({
        headerName: "Quyền", field: "role", width: 130,
        cellRenderer: (p: any) => {
          const map: any = { admin: "Administrator", manager: "Manager", member: "Thành viên" };
          const col: any = { admin: "#fdb71a", manager: "#7C3AED", member: "#006b68" };
          return `<span style="background:${col[p.value] || "#6b7280"};color:#fff;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600">${map[p.value] || p.value}</span>`;
        }
      });
    }

    cols.push({
      headerName: "Trạng thái", field: "status", width: 110,
      cellRenderer: (p: any) => {
        const bg: any = { active: "#E6F4F4", inactive: "#FEF4D6", banned: "#FEE2E2", deleted: "#F3F4F6" };
        const tx: any = { active: "#005250", inactive: "#92610A", banned: "#DC2626", deleted: "#6B7280" };
        const lb: any = { active: "Hoạt động", inactive: "Ít HĐ", banned: "Bị ban", deleted: "Đã xóa" };
        return `<span style="background:${bg[p.value] || '#eee'};color:${tx[p.value] || '#333'};padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600">${lb[p.value] || p.value}</span>`;
      }
    });

    cols.push({
      headerName: "Thao tác", sortable: false, filter: false, width: 190,
      cellRenderer: (p: any) => {
        const id = p.data.id;
        const editBtn   = `<button onclick="window._ma('edit','${id}')"   class="act-btn"              title="Sửa"><i class='fa-regular fa-pen-to-square'></i></button>`;
        const deleteBtn = `<button onclick="window._ma('delete','${id}')" class="act-btn act-btn--danger" title="Xóa"><i class='fa-regular fa-trash-can'></i></button>`;
        const noteBtn   = `<button onclick="window._ma('note','${id}')"   class="act-btn act-btn--blue"   title="Ghi chú"><i class='fa fa-cloud'></i></button>`;
        const detailBtn = `<button onclick="window._ma('detail','${id}')" class="act-btn"              title="Chi tiết"><i class='fa-regular fa-eye'></i></button>`;
        const wrap = (inner: string) => `<div style="display:flex;gap:5px;align-items:center;height:100%;padding:0 4px">${inner}</div>`;

        if (isAdmin)   return wrap(editBtn + deleteBtn + noteBtn + detailBtn);
        if (isManager) return wrap(editBtn + noteBtn + detailBtn);
        if (p.data.email === currentEmail) return wrap(editBtn + detailBtn);
        return "";
      }
    });

    this.colDefs = cols;
  }

  // ── Note modal ─────────────────────────────────────────────────────────────
  openNote(member: any) {
    this.noteTarget = member;
    this.noteText   = "";
    this.noteComments = [];
    this.loadNoteComments();
  }

  loadNoteComments() {
    if (!this.noteTarget?.id) return;
    this.loadingNoteComments = true;
    this.api.getMemberComments(this.noteTarget.id).subscribe({
      next: (c: any[]) => { this.noteComments = c; this.loadingNoteComments = false; },
      error: () => { this.loadingNoteComments = false; }
    });
  }

  submitNote() {
    if (!this.noteText.trim() || !this.noteTarget?.id) return;
    this.savingNote = true;
    this.api.addComment(this.noteTarget.id, this.noteText).subscribe({
      next:  () => { this.noteText = ""; this.savingNote = false; this.loadNoteComments(); },
      error: (e: any) => { alert(e.error?.error || "Lỗi lưu ghi chú"); this.savingNote = false; }
    });
  }

  // ── Members CRUD ────────────────────────────────────────────────────────────
  load() {
    this.loading = true;
    this.api.getMembers().subscribe({
      next: (m: any[]) => { this.members = m; this.loading = false; },
      error: (e: any) => { this.error = e.error?.error || "Lỗi tải danh sách thành viên"; this.loading = false; }
    });
  }

  deleteMember(member: any) {
    if (!confirm(`Bạn có chắc chắn muốn xóa thành viên "${member.name}"?`)) return;
    this.api.updateStatus(member.id, "deleted").subscribe({
      next: () => this.load(),
      error: (e: any) => alert(e.error?.error || "Lỗi xóa thành viên")
    });
  }

  onFormSaved()    { this.showForm = false; this.selectedMember = null; this.load(); }
  onGridReady(e: GridReadyEvent) { this.gridApi = e.api; e.api.sizeColumnsToFit(); }
  onSearch(v: string) { this.gridApi?.setGridOption("quickFilterText", v); }

  get activeCount()   { return this.members.filter(m => m.status === "active").length; }
  get inactiveCount() { return this.members.filter(m => m.status === "inactive").length; }
  get bannedCount()   { return this.members.filter(m => m.status === "banned").length; }
}
