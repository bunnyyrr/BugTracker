import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Bug,
  BugComment,
  BugDetails,
  BugFilter,
  BugPage,
  CloseBugRequest,
  CreateBugRequest,
  ReturnBugRequest,
  SubmitBugRequest,
} from './models/bug';

@Injectable({ providedIn: 'root' })
export class BugService {
  private readonly http = inject(HttpClient);

  getBugs(
    projectId: number,
    filter: BugFilter = 'ACTUAL',
    text = '',
    page = 1,
  ): Observable<BugPage> {
    let params = new HttpParams().set('filter', filter).set('page', page.toString());

    if (text) {
      params = params.set('text', text);
    }

    return this.http.get<BugPage>(`/api/projects/${projectId}/bugs`, { params });
  }

  createBug(projectId: number, data: CreateBugRequest): Observable<Bug> {
    const body = new FormData();
    body.append('title', data.title);
    body.append('priority', data.priority);
    body.append('description', data.description);
    body.append('stepsToReproduce', data.stepsToReproduce);
    if (data.expectedResult) body.append('expectedResult', data.expectedResult);
    if (data.actualResult) body.append('actualResult', data.actualResult);
    for (const file of data.files) body.append('files[]', file);

    return this.http.post<Bug>(`/api/projects/${projectId}/bugs`, body);
  }

  getBug(bugId: number): Observable<BugDetails> {
    return this.http.get<BugDetails>(`/api/bugs/${bugId}`);
  }

  deleteBug(bugId: number): Observable<void> {
    return this.http.delete<void>(`/api/bugs/${bugId}`);
  }

  takeInWork(bugId: number): Observable<Bug> {
    return this.http.post<Bug>(`/api/bugs/${bugId}/take`, {});
  }

  abandon(bugId: number): Observable<Bug> {
    return this.http.post<Bug>(`/api/bugs/${bugId}/abandon`, {});
  }

  submitForReview(bugId: number, urls: string[]): Observable<Bug> {
    const body: SubmitBugRequest = { urls };
    return this.http.post<Bug>(`/api/bugs/${bugId}/submit`, body);
  }

  closeBug(bugId: number, comment?: string): Observable<Bug> {
    const body: CloseBugRequest = { comment };
    return this.http.post<Bug>(`/api/bugs/${bugId}/close`, body);
  }

  returnToWork(bugId: number, comment: string): Observable<Bug> {
    const body: ReturnBugRequest = { comment };
    return this.http.post<Bug>(`/api/bugs/${bugId}/return`, body);
  }

  addComment(bugId: number, text: string, files: File[] = []): Observable<BugComment> {
    const body = new FormData();
    if (text) body.append('text', text);
    for (const file of files) body.append('files[]', file);

    return this.http.post<BugComment>(`/api/bugs/${bugId}/comments`, body);
  }

  getAttachment(attachmentId: number): Observable<Blob> {
    return this.http.get(`/api/attachments/${attachmentId}`, { responseType: 'blob' });
  }
}
