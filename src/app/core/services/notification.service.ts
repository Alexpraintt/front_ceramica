import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private snack = inject(MatSnackBar);

  ok(msg: string)    { this.snack.open(`✓ ${msg}`, 'OK', { duration: 3000, panelClass: 'snack-ok'    }); }
  error(msg: string) { this.snack.open(`✗ ${msg}`, 'OK', { duration: 4000, panelClass: 'snack-error' }); }
}
