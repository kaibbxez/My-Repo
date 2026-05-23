import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { ApiService } from "../../core/api.service";
import { AuthService } from "../../auth/auth.service";

@Component({
  selector: "app-member-comment",
  templateUrl: "./member-comment.component.html",
  styleUrls: ["./member-comment.component.scss"]
})
export class MemberCommentComponent implements OnInit {
  @Input() member: any;
  @Output() closed = new EventEmitter<void>();
  comments: any[] = [];
  newComment = "";
  loading = false;
  saving = false;
  canComment = false;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.canComment = this.auth.isTreasurer();
    this.loadComments();
  }

  loadComments() {
    this.loading = true;
    this.api.getMemberComments(this.member.id).subscribe({
      next: (c: any[]) => { this.comments = c; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  addComment() {
    if (!this.newComment.trim()) return;
    this.saving = true;
    this.api.addComment(this.member.id, this.newComment).subscribe({
      next:  () => { this.newComment = ""; this.saving = false; this.loadComments(); },
      error: () => { this.saving = false; }
    });
  }
}
