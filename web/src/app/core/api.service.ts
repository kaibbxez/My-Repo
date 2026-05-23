import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Finance
  getFinance()                   { return this.http.get<any[]>(`${this.base}/api/finance`); }
  getFinanceSummary()            { return this.http.get<any>(`${this.base}/api/finance/summary`); }
  addTransaction(body: any)      { return this.http.post(`${this.base}/api/finance`, body); }

  // Attendance
  getAttendance(matchId: string) { return this.http.get<any[]>(`${this.base}/api/attendance/${matchId}`); }
  checkin(body: any)             { return this.http.post(`${this.base}/api/attendance`, body); }

  // Stats
  getLeaderboard()               { return this.http.get<any[]>(`${this.base}/api/stats/leaderboard`); }
  getMyStats()                   { return this.http.get<any>(`${this.base}/api/stats/me`); }
  addStats(body: any)            { return this.http.post(`${this.base}/api/stats`, body); }

  // Lineup
  getLineup(matchId: string)     { return this.http.get<any>(`${this.base}/api/lineup/${matchId}`); }
  randomLineup(body: any)        { return this.http.post(`${this.base}/api/lineup/random`, body); }
  // Members
  getMembers()                        { return this.http.get<any[]>(`${this.base}/api/members`); }
  getMe()                             { return this.http.get<any>(`${this.base}/api/members/me`); }
  createMember(body: any)             { return this.http.post<any>(`${this.base}/api/members`, body); }
  updateMember(id: string, body: any) { return this.http.patch<any>(`${this.base}/api/members/${id}`, body); }
  updateStatus(id: string, s: string) { return this.http.patch<any>(`${this.base}/api/members/${id}/status`, { status: s }); }
  getMemberComments(id: string)       { return this.http.get<any[]>(`${this.base}/api/members/${id}/comments`); }
  addComment(id: string, content: string) { return this.http.post<any>(`${this.base}/api/members/${id}/comments`, { content }); }

  // Matches
  getMatches()                   { return this.http.get<any[]>(`${this.base}/api/matches`); }
  createMatch(body: any)         { return this.http.post(`${this.base}/api/matches`, body); }
}

