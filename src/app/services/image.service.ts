import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { API_BASE_URL } from './api.service';
import { Farm, User } from '../models/models';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Profile and farm pictures. They are stored in MongoDB and need a login to view, so they are
 * fetched with the auth token (a plain <img src> cannot send it) and shown from a local blob URL.
 */
@Injectable({ providedIn: 'root' })
export class ImageService {
  private cache = new Map<string, Observable<string>>();

  constructor(private http: HttpClient) {}

  /** Blob URL for a stored picture. Each id is downloaded once per page load. */
  objectUrl(photoId: string): Observable<string> {
    let url$ = this.cache.get(photoId);
    if (!url$) {
      url$ = this.http.get(`${API_BASE_URL}/images/${photoId}`, { responseType: 'blob' }).pipe(
        map(blob => URL.createObjectURL(blob)),
        shareReplay(1)
      );
      this.cache.set(photoId, url$);
    }
    return url$;
  }

  /** Returns an error message, or null when the file can be uploaded. */
  validate(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) return 'Only JPG, PNG or WebP pictures are allowed.';
    if (file.size > MAX_PHOTO_BYTES) return 'The picture is larger than 5 MB.';
    return null;
  }

  private form(file: File): FormData {
    const data = new FormData();
    data.append('file', file);
    return data;
  }

  uploadUserPhoto(userId: string, file: File): Observable<User> {
    return this.http.post<User>(`${API_BASE_URL}/users/${userId}/photo`, this.form(file));
  }

  deleteUserPhoto(userId: string): Observable<User> {
    return this.http.delete<User>(`${API_BASE_URL}/users/${userId}/photo`);
  }

  uploadFarmPhoto(farmId: string, file: File): Observable<Farm> {
    return this.http.post<Farm>(`${API_BASE_URL}/farms/${farmId}/photo`, this.form(file));
  }

  deleteFarmPhoto(farmId: string): Observable<Farm> {
    return this.http.delete<Farm>(`${API_BASE_URL}/farms/${farmId}/photo`);
  }
}
