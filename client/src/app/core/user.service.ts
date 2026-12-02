import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UpdateProfileRequest, User } from './models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  getMe(): Observable<User> {
    return this.http.get<User>('/api/me');
  }

  updateProfile(data: UpdateProfileRequest): Observable<User> {
    return this.http.put<User>('/api/me', data);
  }

  deleteProfile(): Observable<void> {
    return this.http.delete<void>('/api/me');
  }
}
