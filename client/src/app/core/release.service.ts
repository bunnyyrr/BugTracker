import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReleaseSummary } from './models/release';

@Injectable({ providedIn: 'root' })
export class ReleaseService {
  private readonly http = inject(HttpClient);

  getReleases(projectId: number): Observable<ReleaseSummary[]> {
    return this.http.get<ReleaseSummary[]>(`/api/projects/${projectId}/releases`);
  }
}
