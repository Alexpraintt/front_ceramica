import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { filter } from 'rxjs/operators';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/categorias': 'Categorías',
  '/productos': 'Productos',
  '/materias-primas': 'Materias Primas',
  '/clientes': 'Clientes',
  '/ventas': 'Ventas',
  '/ordenes-produccion': 'Órdenes de Producción',
  '/inventario': 'Movimientos de Inventario',
  '/usuarios': 'Usuarios',
  '/roles': 'Roles',
};

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatSidenavModule, MatIconModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent implements OnInit {
  private router = inject(Router);

  isSidebarOpen = signal(true);
  currentPageTitle = signal('Dashboard');

  ngOnInit() {
    // Título inicial
    this.updateTitle(this.router.url);

    // Actualizar título en cada navegación
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => this.updateTitle(e.urlAfterRedirects));
  }

  toggleSidebar() {
    this.isSidebarOpen.set(!this.isSidebarOpen());
  }

  private updateTitle(url: string) {
    const path = '/' + url.split('/')[1];
    this.currentPageTitle.set(PAGE_TITLES[path] ?? 'Ceramix ERP');
  }
}
