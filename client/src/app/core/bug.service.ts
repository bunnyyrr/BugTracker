import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bug, BugFilter, BugPage, CreateBugRequest } from './models/bug';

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
    for (const file of data.files) body.append('files', file);

    return this.http.post<Bug>(`/api/projects/${projectId}/bugs`, body);
  }
}
