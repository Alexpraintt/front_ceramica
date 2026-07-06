import {
  Component, OnInit, OnDestroy, inject, signal,
  AfterViewInit, ElementRef, ViewChild, NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { catchError, of, interval, Subscription } from 'rxjs';

declare const Chart: any;

export interface KpiCard {
  key: string;
  title: string;
  value: number;
  unit: string;
  icon: string;
  color: string;
  bg: string;
  trend: number; // % crecimiento simulado
  sparkline: number[];
}

export interface AlertaItem {
  tipo: 'danger' | 'warning' | 'info';
  icono: string;
  mensaje: string;
}

export interface ActividadItem {
  icono: string;
  color: string;
  bg: string;
  texto: string;
  hora: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private http  = inject(HttpClient);
  private zone  = inject(NgZone);

  @ViewChild('ventasChart')    ventasChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('donutChart')     donutChartRef!:  ElementRef<HTMLCanvasElement>;
  @ViewChild('barrasChart')    barrasChartRef!: ElementRef<HTMLCanvasElement>;

  // Tiempo real
  horaActual  = signal('');
  fechaActual = signal('');
  private timerSub!: Subscription;

  // KPIs
  kpis = signal<KpiCard[]>([
    { key:'productos',   title:'Productos',         value:0,  unit:'',   icon:'inventory_2',    color:'#3b82f6', bg:'#eff6ff', trend:+12, sparkline:[30,45,38,55,60,48,70] },
    { key:'categorias',  title:'Categorías',        value:0,  unit:'',   icon:'category',       color:'#8b5cf6', bg:'#f5f3ff', trend:+5,  sparkline:[5,6,5,7,8,7,9] },
    { key:'clientes',    title:'Clientes',           value:0,  unit:'',   icon:'people',         color:'#10b981', bg:'#ecfdf5', trend:+18, sparkline:[20,28,32,29,38,42,45] },
    { key:'ventas',      title:'Ventas del Día',    value:0,  unit:'S/', icon:'point_of_sale',  color:'#f59e0b', bg:'#fffbeb', trend:+8,  sparkline:[3200,4100,3800,5200,4900,6100,7200] },
    { key:'ordenes',     title:'Órdenes Producción',value:0,  unit:'',   icon:'factory',        color:'#ef4444', bg:'#fef2f2', trend:-3,  sparkline:[12,15,10,18,16,14,18] },
    { key:'materias',    title:'Materias Primas',   value:0,  unit:'',   icon:'science',        color:'#06b6d4', bg:'#ecfeff', trend:+2,  sparkline:[40,42,39,45,44,47,46] },
  ]);

  // Alertas
  alertas = signal<AlertaItem[]>([]);

  // Actividad reciente (mock enriquecida con datos reales al final)
  actividad = signal<ActividadItem[]>([
    { icono:'receipt',          color:'#10b981', bg:'#ecfdf5', texto:'Venta registrada — Cliente García',     hora:'08:42' },
    { icono:'factory',          color:'#3b82f6', bg:'#eff6ff', texto:'Nueva orden de producción iniciada',   hora:'08:30' },
    { icono:'person_add',       color:'#8b5cf6', bg:'#f5f3ff', texto:'Cliente "Edificaciones SAC" registrado', hora:'07:55' },
    { icono:'inventory_2',      color:'#f59e0b', bg:'#fffbeb', texto:'Producto "Porcelanato Gris" actualizado', hora:'07:20' },
    { icono:'check_circle',     color:'#10b981', bg:'#ecfdf5', texto:'Orden OP-2026-018 finalizada',          hora:'06:50' },
    { icono:'warning',          color:'#ef4444', bg:'#fef2f2', texto:'Stock bajo detectado: Arcilla Blanca',  hora:'06:30' },
  ]);

  // Accesos rápidos
  accesos = [
    { label:'Productos',     icon:'inventory_2',         route:'/productos',          color:'#3b82f6' },
    { label:'Categorías',    icon:'category',            route:'/categorias',         color:'#8b5cf6' },
    { label:'Clientes',      icon:'people',              route:'/clientes',           color:'#10b981' },
    { label:'Ventas',        icon:'point_of_sale',       route:'/ventas',             color:'#f59e0b' },
    { label:'Producción',    icon:'factory',             route:'/ordenes-produccion', color:'#ef4444' },
    { label:'Mat. Primas',   icon:'science',             route:'/materias-primas',    color:'#06b6d4' },
    { label:'Usuarios',      icon:'manage_accounts',     route:'/usuarios',           color:'#6366f1' },
    { label:'Roles',         icon:'admin_panel_settings',route:'/roles',              color:'#ec4899' },
  ];

  // Contadores animados
  displayValues: Record<string, number> = {};
  private chartInstances: any[] = [];

  ngOnInit() {
    this.actualizarReloj();
    this.timerSub = interval(1000).subscribe(() => this.actualizarReloj());
    this.cargarDatos();
  }

  ngAfterViewInit() {
    // Charts se inicializan después de que los datos cargan
  }

  private actualizarReloj() {
    const now   = new Date();
    const h     = now.getHours().toString().padStart(2,'0');
    const m     = now.getMinutes().toString().padStart(2,'0');
    const s     = now.getSeconds().toString().padStart(2,'0');
    this.horaActual.set(`${h}:${m}:${s}`);

    const dias   = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    const meses  = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    const d = now.getDate();
    const dia = dias[now.getDay()];
    const mes = meses[now.getMonth()];
    const anio = now.getFullYear();
    this.fechaActual.set(`${dia} ${d} de ${mes} de ${anio}`);
  }

  private cargarDatos() {
    const api = environment.apiUrl;
    const endpoints = [
      { key:'productos',  url:`${api}/productos`          },
      { key:'categorias', url:`${api}/categorias`         },
      { key:'clientes',   url:`${api}/clientes`           },
      { key:'ventas',     url:`${api}/ventas`             },
      { key:'ordenes',    url:`${api}/ordenes-produccion` },
      { key:'materias',   url:`${api}/materias-primas`    },
    ];

    endpoints.forEach(({ key, url }) => {
      this.http.get<any[]>(url).pipe(catchError(() => of([]))).subscribe(data => {
        this.kpis.update(cards => {
          const idx = cards.findIndex(c => c.key === key);
          if (idx < 0) return cards;
          const copia = [...cards];
          let valor = data.length;
          // Para ventas: suma total del día
          if (key === 'ventas') {
            const hoy = new Date().toDateString();
            const ventasHoy = data.filter((v:any) => v.fechaVenta && new Date(v.fechaVenta).toDateString() === hoy);
            valor = ventasHoy.reduce((s:number, v:any) => s + Number(v.total ?? 0), 0);
          }
          copia[idx] = { ...copia[idx], value: valor };
          this.animarContador(key, valor);
          return copia;
        });

        // Alertas inteligentes desde datos reales
        if (key === 'productos') {
          const stockBajo = data.filter((p:any) => (p.stockActual ?? 0) <= (p.stockMinimo ?? 5) && p.estado);
          if (stockBajo.length > 0) {
            this.alertas.update(a => [...a,
              { tipo:'warning', icono:'inventory_2', mensaje:`${stockBajo.length} producto(s) con stock bajo o crítico` }
            ]);
          }
        }
        if (key === 'ordenes') {
          const pendientes = data.filter((o:any) => o.estado === 'PENDIENTE' || o.estado === 'EN_PROCESO');
          if (pendientes.length > 0) {
            this.alertas.update(a => [...a,
              { tipo:'info', icono:'factory', mensaje:`${pendientes.length} orden(es) de producción activas` }
            ]);
          }
        }
        if (key === 'ventas') {
          const pendientes = data.filter((v:any) => v.estado === 'PENDIENTE');
          if (pendientes.length > 0) {
            this.alertas.update(a => [...a,
              { tipo:'danger', icono:'point_of_sale', mensaje:`${pendientes.length} venta(s) pendiente(s) de cobro` }
            ]);
          }
        }

        // Inicializa charts después de que todos los datos lleguen
        this.zone.runOutsideAngular(() => {
          setTimeout(() => this.inicializarCharts(data, key), 300);
        });
      });
    });
  }

  private animarContador(key: string, target: number) {
    const steps = 40;
    const step  = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        this.displayValues[key] = target;
        clearInterval(timer);
      } else {
        this.displayValues[key] = Math.round(current);
      }
    }, 30);
  }

  private chartsInit: Record<string, boolean> = {};

  private inicializarCharts(data: any[], key: string) {
    if (typeof Chart === 'undefined') return;

    if (key === 'ventas' && !this.chartsInit['ventas'] && this.ventasChartRef) {
      this.chartsInit['ventas'] = true;
      const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
      const mesActual = new Date().getMonth();
      const labels = meses.slice(Math.max(0, mesActual - 5), mesActual + 1);
      const valores = [18200, 24500, 21000, 28900, 32100, data.reduce((s:number,v:any) => s+Number(v.total??0), 0)];
      const ctx = this.ventasChartRef.nativeElement.getContext('2d');
      const grad = ctx!.createLinearGradient(0,0,0,220);
      grad.addColorStop(0,'rgba(59,130,246,0.3)');
      grad.addColorStop(1,'rgba(59,130,246,0)');
      new Chart(this.ventasChartRef.nativeElement, {
        type:'line',
        data:{
          labels,
          datasets:[{
            label:'Ventas (S/)',
            data: valores,
            borderColor:'#3b82f6',
            backgroundColor: grad,
            borderWidth:3,
            pointBackgroundColor:'#3b82f6',
            pointRadius:5,
            tension:0.4,
            fill:true
          }]
        },
        options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true, grid:{ color:'#f1f5f9' } }, x:{ grid:{ display:false } } } }
      });
    }

    if (key === 'ordenes' && !this.chartsInit['donut'] && this.donutChartRef) {
      this.chartsInit['donut'] = true;
      const pendiente  = data.filter((o:any) => o.estado === 'PENDIENTE').length;
      const enProceso  = data.filter((o:any) => o.estado === 'EN_PROCESO').length;
      const finalizada = data.filter((o:any) => o.estado === 'FINALIZADA').length;
      const cancelada  = data.filter((o:any) => o.estado === 'CANCELADA').length;
      new Chart(this.donutChartRef.nativeElement, {
        type:'doughnut',
        data:{
          labels:['Pendiente','En Proceso','Finalizada','Cancelada'],
          datasets:[{ data:[pendiente,enProceso,finalizada,cancelada], backgroundColor:['#f59e0b','#3b82f6','#10b981','#ef4444'], borderWidth:0, hoverOffset:8 }]
        },
        options:{ responsive:true, maintainAspectRatio:false, cutout:'70%', plugins:{ legend:{ position:'bottom', labels:{ padding:12, font:{ size:11 } } } } }
      });
    }

    if (key === 'productos' && !this.chartsInit['barras'] && this.barrasChartRef) {
      this.chartsInit['barras'] = true;
      const top5 = data.slice(0,5).map((p:any) => ({ nombre: p.nombre?.substring(0,18) ?? 'Producto', stock: p.stockActual ?? 0 }));
      new Chart(this.barrasChartRef.nativeElement, {
        type:'bar',
        data:{
          labels: top5.map(p => p.nombre),
          datasets:[{ label:'Stock', data: top5.map(p => p.stock), backgroundColor:['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444'], borderRadius:8, borderSkipped:false }]
        },
        options:{ responsive:true, maintainAspectRatio:false, indexAxis:'y', plugins:{ legend:{ display:false } }, scales:{ x:{ beginAtZero:true, grid:{ color:'#f1f5f9' } }, y:{ grid:{ display:false } } } }
      });
    }
  }

  saludoDelDia(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  formatValue(kpi: KpiCard): string {
    const v = this.displayValues[kpi.key] ?? 0;
    if (kpi.unit === 'S/') return `S/ ${v.toLocaleString('es-PE', {minimumFractionDigits:0})}`;
    return v.toLocaleString('es-PE');
  }

  maxSpark(arr: number[]): number {
    return Math.max(...arr) || 1;
  }

  ngOnDestroy() {
    this.timerSub?.unsubscribe();
    this.chartInstances.forEach(c => c?.destroy());
  }
}
