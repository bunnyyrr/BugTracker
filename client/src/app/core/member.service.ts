import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Member, AddMemberRequest, ChangeRoleRequest  } from './models/member';
import { User } from './models/user';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);

  getMembers(projectId: number): Observable<Member[]> {
    return this.http.get<Member[]>(`/api/projects/${projectId}/members`);
  }

  findCandidate(projectId: number, username: string): Observable<User> {
    return this.http.get<User>(`/api/projects/${projectId}/candidates`, {
      params: { username },
    });
  }

  addMember(projectId: number, data: AddMemberRequest): Observable<Member> {
    return this.http.post<Member>(`/api/projects/${projectId}/members`, data);
  }

  changeRole(projectId: number, userId: number, data: ChangeRoleRequest): Observable<Member> {
    return this.http.put<Member>(`/api/projects/${projectId}/members/${userId}`, data);
  }

  removeMember(projectId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`/api/projects/${projectId}/members/${userId}`);
  }
}
