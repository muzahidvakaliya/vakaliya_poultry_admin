import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, catchError, of } from 'rxjs';
import { ImageService } from '../../services/image.service';

/** Shows a stored picture (or an icon when there is none). */
@Component({
  selector: 'app-auth-image',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="(src$ | async) as src; else placeholder">
      <img [src]="src" [alt]="alt" [style.width.px]="size" [style.height.px]="size"
           [class.rounded-circle]="shape === 'circle'" [class.rounded-3]="shape === 'rounded'"
           style="object-fit: cover; flex-shrink: 0;">
    </ng-container>
    <ng-template #placeholder>
      <div class="d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
           [style.width.px]="size" [style.height.px]="size"
           [class.rounded-circle]="shape === 'circle'" [class.rounded-3]="shape === 'rounded'"
           style="flex-shrink: 0;" [attr.aria-label]="alt">
        <span *ngIf="initial; else iconTpl" class="fw-bold" [style.font-size.px]="size * 0.42">{{ initial }}</span>
        <ng-template #iconTpl><i class="bi" [ngClass]="icon" [style.font-size.px]="size * 0.45"></i></ng-template>
      </div>
    </ng-template>
  `
})
export class AuthImageComponent implements OnChanges {
  @Input() photoId?: string | null;
  @Input() size = 40;
  @Input() shape: 'circle' | 'rounded' = 'circle';
  @Input() icon = 'bi-person';
  @Input() initial = '';
  @Input() alt = '';

  src$: Observable<string | null> = of(null);

  constructor(private images: ImageService) {}

  ngOnChanges() {
    this.src$ = this.photoId
      ? this.images.objectUrl(this.photoId).pipe(catchError(() => of(null)))
      : of(null);
  }
}
