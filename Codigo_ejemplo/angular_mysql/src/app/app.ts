import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  existencia: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private http = inject(HttpClient);
  private readonly api = 'http://localhost:3000/api/productos';

  productos = signal<Producto[]>([]);
  mensaje = signal('');
  nombre = '';
  precio: number | null = null;
  existencia: number | null = null;

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.http.get<Producto[]>(this.api).subscribe({
      next: (datos) => { this.productos.set(datos); this.mensaje.set(''); },
      error: () => this.mensaje.set('No se pudo conectar con la API de Node.js.'),
    });
  }

  guardar(): void {
    if (!this.nombre.trim() || this.precio === null || this.precio < 0 ||
        this.existencia === null || this.existencia < 0 ||
        !Number.isInteger(this.existencia)) {
      this.mensaje.set('Revisa nombre, precio y existencia.');
      return;
    }
    this.http.post<Producto>(this.api, {
      nombre: this.nombre.trim(),
      precio: this.precio,
      existencia: this.existencia,
    }).subscribe({
      next: () => {
        this.nombre = '';
        this.precio = null;
        this.existencia = null;
        this.cargar();
      },
      error: () => this.mensaje.set('Error al guardar el producto.'),
    });
  }

  eliminar(id: number): void {
    this.http.delete(`${this.api}/${id}`).subscribe({
      next: () => this.cargar(),
      error: () => this.mensaje.set('Error al eliminar el producto.'),
    });
  }
}
