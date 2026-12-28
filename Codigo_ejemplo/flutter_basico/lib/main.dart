import 'package:flutter/material.dart';

void main() => runApp(const MiInventario());

class Producto {
  final int id;
  final String nombre;
  final double precio;
  final int existencia;
  Producto(this.id, this.nombre, this.precio, this.existencia);
}

class MiInventario extends StatelessWidget {
  const MiInventario({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Inventario escolar',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: Colors.blue)),
    home: const InventarioPantalla(),
  );
}

class InventarioPantalla extends StatefulWidget {
  const InventarioPantalla({super.key});
  @override
  State<InventarioPantalla> createState() => _InventarioPantallaState();
}

class _InventarioPantallaState extends State<InventarioPantalla> {
  final nombre = TextEditingController();
  final precio = TextEditingController();
  final existencia = TextEditingController();
  final List<Producto> productos = [];
  int siguienteId = 1;
  String mensaje = '';

  @override
  void dispose() {
    nombre.dispose(); precio.dispose(); existencia.dispose();
    super.dispose();
  }

  void guardar() {
    final p = double.tryParse(precio.text.replaceAll(',', '.'));
    final e = int.tryParse(existencia.text);
    if (nombre.text.trim().isEmpty || p == null || !p.isFinite || p < 0 ||
        e == null || e < 0) {
      setState(() => mensaje = 'Revisa nombre, precio y existencia.');
      return;
    }
    setState(() {
      productos.add(Producto(siguienteId++, nombre.text.trim(), p, e));
      mensaje = 'Producto agregado correctamente.';
    });
    nombre.clear(); precio.clear(); existencia.clear();
  }

  void eliminar(int id) {
    setState(() => productos.removeWhere((p) => p.id == id));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Inventario escolar')),
    body: Center(child: ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 700),
      child: ListView(padding: const EdgeInsets.all(16), children: [
        TextField(controller: nombre,
          decoration: const InputDecoration(labelText: 'Nombre')),
        TextField(controller: precio, keyboardType: TextInputType.number,
          decoration: const InputDecoration(labelText: 'Precio')),
        TextField(controller: existencia, keyboardType: TextInputType.number,
          decoration: const InputDecoration(labelText: 'Existencia')),
        const SizedBox(height: 14),
        FilledButton(onPressed: guardar, child: const Text('Registrar')),
        if (mensaje.isNotEmpty) Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Text(mensaje),
        ),
        const Divider(),
        Text('Productos: ${productos.length}',
          style: Theme.of(context).textTheme.titleMedium),
        for (final p in productos)
          ListTile(
            title: Text(p.nombre),
            subtitle: Text('Precio: ${p.precio.toStringAsFixed(2)} | '
                'Existencia: ${p.existencia}'),
            trailing: IconButton(icon: const Icon(Icons.delete),
              onPressed: () => eliminar(p.id)),
          ),
      ]),
    )),
  );
}
