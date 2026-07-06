import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./presentation/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./presentation/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'categorias',
        loadComponent: () => import('./presentation/categorias/components/categorias.component').then(m => m.CategoriasComponent)
      },
      {
        path: 'productos',
        loadComponent: () => import('./presentation/productos/productos.component').then(m => m.ProductosComponent)
      },
      {
        path: 'materias-primas',
        loadComponent: () => import('./presentation/materias-primas/materias-primas.component').then(m => m.MateriasPrimasComponent)
      },
      {
        path: 'clientes',
        loadComponent: () => import('./presentation/clientes/clientes.component').then(m => m.ClientesComponent)
      },
      {
        path: 'ordenes-produccion',
        loadComponent: () => import('./presentation/ordenes-produccion/ordenes-produccion.component').then(m => m.OrdenesProduccionComponent)
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./presentation/usuarios/usuarios.component').then(m => m.UsuariosComponent)
      },
      // Rutas aún sin implementar
      {
        path: 'ventas',
        loadComponent: () => import('./presentation/ventas/ventas.component').then(m => m.VentasComponent)
      },
      {
        path: 'inventario',
        loadComponent: () => import('./presentation/placeholder/placeholder.component').then(m => m.PlaceholderComponent),
        data: { titulo: 'Movimientos de Inventario' }
      },
      {
        path: 'roles',
        loadComponent: () => import('./presentation/roles/roles.component').then(m => m.RolesComponent)
      },
    ]
  },
  { path: '**', redirectTo: '' }
];
