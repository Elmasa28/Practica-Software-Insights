import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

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
  productos = signal<Producto[]>([
    { id: 1, nombre: 'Cuaderno', precio: 35, existencia: 12 },
    { id: 2, nombre: 'Lápiz', precio: 8, existencia: 40 },
  ]);
  nombre = '';
  precio: number | null = null;
  existencia: number | null = null;
  mensaje = signal('');
  private proximoId = 3;

  agregar(): void {
    if (!this.nombre.trim() || this.precio === null ||
        !Number.isFinite(this.precio) || this.precio < 0 ||
        this.existencia === null || !Number.isInteger(this.existencia) ||
        this.existencia < 0) {
      this.mensaje.set('Revisa los tres campos antes de guardar.');
      return;
    }
    const nuevo: Producto = {
      id: this.proximoId++,
      nombre: this.nombre.trim(),
      precio: this.precio,
      existencia: this.existencia,
    };
    this.productos.update(lista => [...lista, nuevo]);
    this.nombre = '';
    this.precio = null;
    this.existencia = null;
    this.mensaje.set('Producto registrado.');
  }

  eliminar(id: number): void {
    this.productos.update(lista => lista.filter(p => p.id !== id));
  }
}
