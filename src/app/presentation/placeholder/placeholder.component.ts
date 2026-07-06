import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="placeholder-wrapper">
      <div class="placeholder-card">
        <mat-icon class="placeholder-icon">construction</mat-icon>
        <h2>{{ titulo }}</h2>
        <p>Este módulo está en desarrollo. Pronto estará disponible.</p>
      </div>
    </div>
  `,
  styles: [`
    .placeholder-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }
    .placeholder-card {
      text-align: center;
      background: #fff;
      border-radius: 16px;
      padding: 60px 80px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07);
    }
    .placeholder-icon {
      font-size: 64px;
      height: 64px;
      width: 64px;
      color: #ff6b00;
      opacity: 0.7;
    }
    h2 {
      color: #1a2a3a;
      font-size: 22px;
      margin: 16px 0 8px;
    }
    p {
      color: #7a8fa6;
      margin: 0;
      font-size: 15px;
    }
  `]
})
export class PlaceholderComponent {
  private route = inject(ActivatedRoute);
  titulo = this.route.snapshot.data['titulo'] ?? 'Módulo';
}
