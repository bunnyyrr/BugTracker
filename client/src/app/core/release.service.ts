import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ChangePlannedDateRequest,
  CreateReleaseRequest,
  PublishPreview,
  Release,
  ReleaseBugsRequest,
  ReleaseDetails,
  ReleaseSummary,
} from './models/release';
import { BugCard } from './models/bug';

@Injectable({ providedIn: 'root' })
export class ReleaseService {
  private readonly http = inject(HttpClient);

  getReleases(projectId: number): Observable<ReleaseSummary[]> {
    return this.http.get<ReleaseSummary[]>(`/api/projects/${projectId}/releases`);
  }

  createRelease(projectId: number, data: CreateReleaseRequest): Observable<Release> {
    return this.http.post<Release>(`/api/projects/${projectId}/releases`, data);
  }

  getRelease(releaseId: number): Observable<ReleaseDetails> {
    return this.http.get<ReleaseDetails>(`/api/releases/${releaseId}`);
  }

  changePlannedDate(releaseId: number, plannedDate: string): Observable<Release> {
    const body: ChangePlannedDateRequest = { plannedDate };
    return this.http.put<Release>(`/api/releases/${releaseId}/planned-date`, body);
  }

  deleteRelease(releaseId: number): Observable<void> {
    return this.http.delete<void>(`/api/releases/${releaseId}`);
  }

  getAvailableBugs(releaseId: number): Observable<BugCard[]> {
    return this.http.get<BugCard[]>(`/api/releases/${releaseId}/available-bugs`);
  }

  addBugs(releaseId: number, bugIds: number[]): Observable<Release> {
    const body: ReleaseBugsRequest = { bugIds };
    return this.http.post<Release>(`/api/releases/${releaseId}/bugs`, body);
  }

  removeBugs(releaseId: number, bugIds: number[]): Observable<Release> {
    const body: ReleaseBugsRequest = { bugIds };
    return this.http.post<Release>(`/api/releases/${releaseId}/bugs/remove`, body);
  }

  getPublishPreview(releaseId: number): Observable<PublishPreview> {
    return this.http.get<PublishPreview>(`/api/releases/${releaseId}/publish-preview`);
  }

  publish(releaseId: number): Observable<Release> {
    return this.http.post<Release>(`/api/releases/${releaseId}/publish`, {});
  }
}
