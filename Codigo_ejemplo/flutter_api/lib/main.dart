import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

// Cambia esta dirección al compilar si usarás otra plataforma o servidor.
const apiUrl = String.fromEnvironment(
  'API_URL',
  defaultValue: 'http://localhost:3000/api/productos',
);

void main() => runApp(const InventarioApp());

class InventarioApp extends StatelessWidget {
  const InventarioApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      title: 'Inventario Flutter',
      debugShowCheckedModeBanner: false,
      home: InventarioPagina(),
    );
  }
}

class InventarioPagina extends StatefulWidget {
  const InventarioPagina({super.key});

  @override
  State<InventarioPagina> createState() => _InventarioPaginaState();
}

class _InventarioPaginaState extends State<InventarioPagina> {
  final nombre = TextEditingController();
  final precio = TextEditingController();
  final existencia = TextEditingController();
  List<dynamic> productos = [];
  String mensaje = '';
  bool cargando = false;

  @override
  void initState() {
    super.initState();
    cargar();
  }

  @override
  void dispose() {
    nombre.dispose();
    precio.dispose();
    existencia.dispose();
    super.dispose();
  }

  Future<void> cargar() async {
    setState(() { cargando = true; mensaje = ''; });
    try {
      final respuesta = await http.get(Uri.parse(apiUrl));
      if (respuesta.statusCode != 200) throw Exception('HTTP ${respuesta.statusCode}');
      final lista = jsonDecode(respuesta.body) as List<dynamic>;
      if (!mounted) return;
      setState(() { productos = lista; });
    } catch (e) {
      if (!mounted) return;
      setState(() { mensaje = 'No se pudo consultar la API: $e'; });
    } finally {
      if (mounted) setState(() { cargando = false; });
    }
  }

  Future<void> guardar() async {
    final p = double.tryParse(precio.text.replaceAll(',', '.'));
    final e = int.tryParse(existencia.text);
    if (nombre.text.trim().isEmpty || p == null || p < 0 || e == null || e < 0) {
      setState(() { mensaje = 'Completa nombre, precio y existencia válidos.'; });
      return;
    }
    try {
      final respuesta = await http.post(
        Uri.parse(apiUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'nombre': nombre.text.trim(),
          'precio': p,
          'existencia': e,
        }),
      );
      if (respuesta.statusCode != 201) throw Exception('HTTP ${respuesta.statusCode}');
      nombre.clear();
      precio.clear();
      existencia.clear();
      await cargar();
    } catch (e) {
      if (!mounted) return;
      setState(() { mensaje = 'No se pudo guardar: $e'; });
    }
  }

  Future<void> eliminar(int id) async {
    try {
      final respuesta = await http.delete(Uri.parse('$apiUrl/$id'));
      if (respuesta.statusCode != 204) throw Exception('HTTP ${respuesta.statusCode}');
      await cargar();
    } catch (e) {
      if (!mounted) return;
      setState(() { mensaje = 'No se pudo eliminar: $e'; });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Inventario escolar')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: ListView(
          children: [
            TextField(controller: nombre,
              decoration: const InputDecoration(labelText: 'Nombre')),
            TextField(controller: precio,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(labelText: 'Precio')),
            TextField(controller: existencia,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Existencia')),
            const SizedBox(height: 12),
            FilledButton(onPressed: guardar, child: const Text('Registrar')),
            OutlinedButton(onPressed: cargar, child: const Text('Actualizar')),
            if (mensaje.isNotEmpty) Text(mensaje),
            if (cargando) const LinearProgressIndicator(),
            const SizedBox(height: 12),
            ...productos.map((p) => ListTile(
              title: Text('${p['nombre']}'),
              subtitle: Text('\$${p['precio']} • ${p['existencia']} unidades'),
              trailing: IconButton(
                icon: const Icon(Icons.delete),
                onPressed: () => eliminar(p['id'] as int),
              ),
            )),
          ],
        ),
      ),
    );
  }
}
