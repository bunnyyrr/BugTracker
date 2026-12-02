import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BugFilter, BugPage } from './models/bug';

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
}
