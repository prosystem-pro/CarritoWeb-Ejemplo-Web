import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertaServicio } from '../../../Servicios/Alerta-Servicio';
import { PaqueteRol, RolDatos, RolGuardar, RolServicio } from '../../../Servicios/RolServicio';
import { SpinnerGlobalComponent } from '../../../Componentes/spinner-global/spinner-global.component';
import { EmpresaServicio } from '../../../Servicios/EmpresaServicio';
import { UsuarioServicio } from '../../../Servicios/UsuarioServicio';

interface PaquetePermisos {
  nombre: PaqueteRol;
  descripcion: string;
}

type SeccionConfiguracion = 'roles' | 'empresas' | 'usuarios';

interface EmpresaConfiguracion {
  CodigoEmpresa: number;
  NombreEmpresa: string;
  Direccion: string;
  Eslogan: string;
  Celular: string;
  Estatus: number;
}

interface UsuarioConfiguracion {
  CodigoUsuario: number;
  CodigoEmpresa?: number;
  CodigoRol?: number;
  NombreUsuario: string;
  Estatus: number;
}

@Component({
  selector: 'app-configuracion-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, SpinnerGlobalComponent],
  templateUrl: './configuracion-roles.component.html',
  styleUrl: './configuracion-roles.component.css'
})
export class RolesConfiguracionComponent implements OnInit {
  readonly Paquetes: PaquetePermisos[] = [
    { nombre: 'Propietario', descripcion: 'Acceso a productos, pagos y reportes.' },
    { nombre: 'Administrador', descripcion: 'Administración del sistema, usuarios, roles y configuración.' }
  ];

  Roles: RolDatos[] = [];
  Empresas: EmpresaConfiguracion[] = [];
  Usuarios: UsuarioConfiguracion[] = [];
  SeccionActiva: SeccionConfiguracion = 'roles';
  ModalAbierto: SeccionConfiguracion | null = null;
  readonly RegistrosPorPagina = 10;
  PaginaRoles = 1;
  PaginaEmpresas = 1;
  PaginaUsuarios = 1;
  EmpresaSeleccionada: EmpresaConfiguracion | null = null;
  UsuarioSeleccionado: UsuarioConfiguracion | null = null;
  FormularioEmpresa = this.nuevaEmpresa();
  FormularioUsuario = this.nuevoUsuario();
  ClaveUsuario = '';
  RolSeleccionado: RolDatos | null = null;
  NombreRol = '';
  Estatus = 1;
  NombresRecurso: PaqueteRol[] = [];
  ModificarPermisos = false;
  Cargando = false;
  Guardando = false;
  EliminandoRol: number | null = null;
  CargandoEmpresas = false;
  GuardandoEmpresa = false;
  CargandoUsuarios = false;
  GuardandoUsuario = false;
  MensajeError = '';
  MensajeErrorEmpresa = '';
  MensajeErrorUsuario = '';

  constructor(
    private rolServicio: RolServicio,
    private empresaServicio: EmpresaServicio,
    private usuarioServicio: UsuarioServicio,
    private alertaServicio: AlertaServicio
  ) {}

  ngOnInit(): void {
    this.cargarRoles();
  }

  cambiarSeccion(seccion: SeccionConfiguracion): void {
    this.SeccionActiva = seccion;
    if (seccion === 'empresas' && this.Empresas.length === 0) {
      this.cargarEmpresas();
    }
    if (seccion === 'usuarios') {
      if (this.Empresas.length === 0) {
        this.cargarEmpresas();
      }
      if (this.Roles.length === 0) {
        this.cargarRoles();
      }
      if (this.Usuarios.length === 0) {
        this.cargarUsuarios();
      }
    }
  }

  get EmpresasActivas(): EmpresaConfiguracion[] {
    return this.Empresas.filter((empresa) => empresa.Estatus === 1);
  }

  get RolesActivos(): RolDatos[] {
    return this.Roles.filter((rol) => rol.Estatus === 1);
  }

  get RolesVisibles(): RolDatos[] {
    const inicio = (this.PaginaRoles - 1) * this.RegistrosPorPagina;
    return this.Roles.slice(inicio, inicio + this.RegistrosPorPagina);
  }

  get EmpresasVisibles(): EmpresaConfiguracion[] {
    const inicio = (this.PaginaEmpresas - 1) * this.RegistrosPorPagina;
    return this.Empresas.slice(inicio, inicio + this.RegistrosPorPagina);
  }

  get UsuariosVisibles(): UsuarioConfiguracion[] {
    const inicio = (this.PaginaUsuarios - 1) * this.RegistrosPorPagina;
    return this.Usuarios.slice(inicio, inicio + this.RegistrosPorPagina);
  }

  get TotalPaginasRoles(): number {
    return Math.max(1, Math.ceil(this.Roles.length / this.RegistrosPorPagina));
  }

  get TotalPaginasEmpresas(): number {
    return Math.max(1, Math.ceil(this.Empresas.length / this.RegistrosPorPagina));
  }

  get TotalPaginasUsuarios(): number {
    return Math.max(1, Math.ceil(this.Usuarios.length / this.RegistrosPorPagina));
  }

  get EmpresasUsuario(): EmpresaConfiguracion[] {
    return this.Empresas.filter((empresa) =>
      empresa.Estatus === 1 || empresa.CodigoEmpresa === this.FormularioUsuario.CodigoEmpresa
    );
  }

  get RolesUsuario(): RolDatos[] {
    return this.Roles.filter((rol) =>
      rol.Estatus === 1 || rol.CodigoRol === this.FormularioUsuario.CodigoRol
    );
  }

  nombreEmpresa(codigoEmpresa?: number): string {
    return this.Empresas.find((empresa) => empresa.CodigoEmpresa === codigoEmpresa)?.NombreEmpresa || 'Sin empresa';
  }

  nombreRol(codigoRol?: number): string {
    return this.Roles.find((rol) => rol.CodigoRol === codigoRol)?.NombreRol || 'Sin rol';
  }

  abrirNuevoRol(): void {
    this.iniciarNuevo();
    this.ModalAbierto = 'roles';
  }

  abrirNuevaEmpresa(): void {
    this.nuevaEmpresaFormulario();
    this.ModalAbierto = 'empresas';
  }

  abrirNuevoUsuario(): void {
    this.nuevoUsuarioFormulario();
    this.ModalAbierto = 'usuarios';
  }

  cambiarPagina(seccion: SeccionConfiguracion, direccion: -1 | 1): void {
    if (seccion === 'roles') {
      this.PaginaRoles = Math.min(this.TotalPaginasRoles, Math.max(1, this.PaginaRoles + direccion));
    } else if (seccion === 'empresas') {
      this.PaginaEmpresas = Math.min(this.TotalPaginasEmpresas, Math.max(1, this.PaginaEmpresas + direccion));
    } else {
      this.PaginaUsuarios = Math.min(this.TotalPaginasUsuarios, Math.max(1, this.PaginaUsuarios + direccion));
    }
  }

  cerrarModal(): void {
    if (this.Guardando || this.GuardandoEmpresa || this.GuardandoUsuario) {
      return;
    }
    this.ModalAbierto = null;
  }

  cerrarModalDesdeFondo(evento: MouseEvent): void {
    if (evento.target === evento.currentTarget) {
      this.cerrarModal();
    }
  }

  @HostListener('document:keydown.escape')
  cerrarModalConEscape(): void {
    if (this.ModalAbierto) {
      this.cerrarModal();
    }
  }

  private nuevaEmpresa(): Omit<EmpresaConfiguracion, 'CodigoEmpresa'> {
    return { NombreEmpresa: '', Direccion: '', Eslogan: '', Celular: '', Estatus: 1 };
  }

  private nuevoUsuario(): {
    CodigoEmpresa: number | null;
    CodigoRol: number | null;
    NombreUsuario: string;
    Estatus: number;
  } {
    return { CodigoEmpresa: null, CodigoRol: null, NombreUsuario: '', Estatus: 1 };
  }

  cargarEmpresas(): void {
    this.CargandoEmpresas = true;
    this.MensajeErrorEmpresa = '';
    this.empresaServicio.Listado().subscribe({
      next: (respuesta) => {
        const filas = respuesta?.data;
        if (!Array.isArray(filas)) {
          this.Empresas = [];
          this.MensajeErrorEmpresa = respuesta?.message || 'El servidor devolvió un listado de empresas no válido.';
        } else {
          this.Empresas = filas
            .map((fila: unknown) => this.normalizarEmpresa(fila))
            .filter((empresa: EmpresaConfiguracion | null): empresa is EmpresaConfiguracion => empresa !== null);
          this.PaginaEmpresas = Math.min(this.PaginaEmpresas, this.TotalPaginasEmpresas);
        }
        this.CargandoEmpresas = false;
      },
      error: (error: unknown) => {
        this.MensajeErrorEmpresa = this.obtenerMensajeError(error);
        this.CargandoEmpresas = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  nuevaEmpresaFormulario(): void {
    this.EmpresaSeleccionada = null;
    this.FormularioEmpresa = this.nuevaEmpresa();
    this.MensajeErrorEmpresa = '';
    this.ModalAbierto = null;
  }

  editarEmpresa(empresa: EmpresaConfiguracion): void {
    this.EmpresaSeleccionada = empresa;
    this.FormularioEmpresa = {
      NombreEmpresa: empresa.NombreEmpresa,
      Direccion: empresa.Direccion,
      Eslogan: empresa.Eslogan,
      Celular: empresa.Celular,
      Estatus: empresa.Estatus
    };
    this.MensajeErrorEmpresa = '';
    this.ModalAbierto = 'empresas';
  }

  guardarEmpresa(): void {
    const nombre = this.FormularioEmpresa.NombreEmpresa.trim();
    if (!nombre) {
      this.MensajeErrorEmpresa = 'Escribe el nombre de la empresa.';
      return;
    }

    const datos = {
      NombreEmpresa: nombre,
      Direccion: this.FormularioEmpresa.Direccion.trim(),
      Eslogan: this.FormularioEmpresa.Eslogan.trim(),
      Celular: this.FormularioEmpresa.Celular.trim(),
      Estatus: Number(this.FormularioEmpresa.Estatus)
    };
    this.GuardandoEmpresa = true;
    this.MensajeErrorEmpresa = '';
    const solicitud = this.EmpresaSeleccionada
      ? this.empresaServicio.Editar({ ...datos, CodigoEmpresa: this.EmpresaSeleccionada.CodigoEmpresa })
      : this.empresaServicio.Crear(datos);

    solicitud.subscribe({
      next: (respuesta) => {
        if (respuesta?.success === false) {
          this.MensajeErrorEmpresa = respuesta.message || 'No se pudo guardar la empresa.';
          this.GuardandoEmpresa = false;
          this.alertaServicio.MostrarAlerta(this.MensajeErrorEmpresa);
          return;
        }
        this.alertaServicio.MostrarExito(
          respuesta?.message || (this.EmpresaSeleccionada ? 'La empresa se actualizó correctamente.' : 'La empresa se creó correctamente.')
        );
        this.GuardandoEmpresa = false;
        this.nuevaEmpresaFormulario();
        this.PaginaEmpresas = 1;
        this.cargarEmpresas();
      },
      error: (error: unknown) => {
        this.MensajeErrorEmpresa = this.obtenerMensajeError(error);
        this.GuardandoEmpresa = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  async eliminarEmpresa(empresa: EmpresaConfiguracion): Promise<void> {
    const confirmado = await this.alertaServicio.Confirmacion(
      '¿Eliminar empresa?',
      `Se eliminará "${empresa.NombreEmpresa}". Esta acción puede estar limitada por sus relaciones.`
    );
    if (!confirmado) {
      return;
    }
    this.empresaServicio.Eliminar(empresa.CodigoEmpresa).subscribe({
      next: (respuesta) => {
        if (respuesta?.success === false) {
          this.alertaServicio.MostrarAlerta(respuesta.message || 'No se pudo eliminar la empresa.');
          return;
        }
        this.alertaServicio.MostrarExito(respuesta?.message || 'La empresa se eliminó correctamente.');
        if (this.EmpresaSeleccionada?.CodigoEmpresa === empresa.CodigoEmpresa) {
          this.nuevaEmpresaFormulario();
        }
        this.cargarEmpresas();
      },
      error: (error: unknown) => this.alertaServicio.MostrarError(error)
    });
  }

  cargarUsuarios(): void {
    this.CargandoUsuarios = true;
    this.MensajeErrorUsuario = '';
    this.usuarioServicio.Listado().subscribe({
      next: (respuesta) => {
        const filas = respuesta?.data;
        if (!Array.isArray(filas)) {
          this.Usuarios = [];
          this.MensajeErrorUsuario = respuesta?.message || 'El servidor devolvió un listado de usuarios no válido.';
        } else {
          this.Usuarios = filas
            .map((fila: unknown) => this.normalizarUsuario(fila))
            .filter((usuario: UsuarioConfiguracion | null): usuario is UsuarioConfiguracion => usuario !== null);
          this.PaginaUsuarios = Math.min(this.PaginaUsuarios, this.TotalPaginasUsuarios);
        }
        this.CargandoUsuarios = false;
      },
      error: (error: unknown) => {
        this.MensajeErrorUsuario = this.obtenerMensajeError(error);
        this.CargandoUsuarios = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  nuevoUsuarioFormulario(): void {
    this.UsuarioSeleccionado = null;
    this.FormularioUsuario = this.nuevoUsuario();
    this.ClaveUsuario = '';
    this.MensajeErrorUsuario = '';
    this.ModalAbierto = null;
  }

  editarUsuario(usuario: UsuarioConfiguracion): void {
    this.UsuarioSeleccionado = usuario;
    this.FormularioUsuario = {
      CodigoEmpresa: usuario.CodigoEmpresa ?? null,
      CodigoRol: usuario.CodigoRol ?? null,
      NombreUsuario: usuario.NombreUsuario,
      Estatus: usuario.Estatus
    };
    this.ClaveUsuario = '';
    this.MensajeErrorUsuario = '';
    this.ModalAbierto = 'usuarios';
  }

  guardarUsuario(): void {
    const nombre = this.FormularioUsuario.NombreUsuario.trim();
    if (!nombre) {
      this.MensajeErrorUsuario = 'Escribe el nombre de usuario.';
      return;
    }
    if (!this.UsuarioSeleccionado && !this.ClaveUsuario) {
      this.MensajeErrorUsuario = 'La contraseña es obligatoria al crear un usuario.';
      return;
    }

    const datos: {
      CodigoEmpresa?: number | null;
      CodigoRol?: number | null;
      NombreUsuario: string;
      Clave?: string;
      Estatus: number;
    } = {
      NombreUsuario: nombre,
      Estatus: Number(this.FormularioUsuario.Estatus)
    };
    if (this.UsuarioSeleccionado) {
      datos.CodigoEmpresa = this.FormularioUsuario.CodigoEmpresa
        ? Number(this.FormularioUsuario.CodigoEmpresa)
        : null;
      datos.CodigoRol = this.FormularioUsuario.CodigoRol
        ? Number(this.FormularioUsuario.CodigoRol)
        : null;
    } else if (this.FormularioUsuario.CodigoEmpresa) {
      datos.CodigoEmpresa = Number(this.FormularioUsuario.CodigoEmpresa);
    } 
    if (!this.UsuarioSeleccionado && this.FormularioUsuario.CodigoRol) {
      datos.CodigoRol = Number(this.FormularioUsuario.CodigoRol);
    }
    if (!this.UsuarioSeleccionado || this.ClaveUsuario.length > 0) {
      datos.Clave = this.ClaveUsuario;
    }

    this.GuardandoUsuario = true;
    this.MensajeErrorUsuario = '';
    const solicitud = this.UsuarioSeleccionado
      ? this.usuarioServicio.Editar({ ...datos, CodigoUsuario: this.UsuarioSeleccionado.CodigoUsuario })
      : this.usuarioServicio.Crear(datos);

    solicitud.subscribe({
      next: (respuesta) => {
        if (respuesta?.success === false) {
          this.MensajeErrorUsuario = respuesta.message || 'No se pudo guardar el usuario.';
          this.GuardandoUsuario = false;
          this.alertaServicio.MostrarAlerta(this.MensajeErrorUsuario);
          return;
        }
        this.alertaServicio.MostrarExito(
          respuesta?.message || (this.UsuarioSeleccionado ? 'El usuario se actualizó correctamente.' : 'El usuario se creó correctamente.')
        );
        this.GuardandoUsuario = false;
        this.nuevoUsuarioFormulario();
        this.PaginaUsuarios = 1;
        this.cargarUsuarios();
      },
      error: (error: unknown) => {
        this.MensajeErrorUsuario = this.obtenerMensajeError(error);
        this.GuardandoUsuario = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  async eliminarUsuario(usuario: UsuarioConfiguracion): Promise<void> {
    const confirmado = await this.alertaServicio.Confirmacion(
      '¿Eliminar usuario?',
      `Se eliminará el usuario "${usuario.NombreUsuario}".`
    );
    if (!confirmado) {
      return;
    }
    this.usuarioServicio.Eliminar(usuario.CodigoUsuario).subscribe({
      next: (respuesta) => {
        if (respuesta?.success === false) {
          this.alertaServicio.MostrarAlerta(respuesta.message || 'No se pudo eliminar el usuario.');
          return;
        }
        this.alertaServicio.MostrarExito(respuesta?.message || 'El usuario se eliminó correctamente.');
        if (this.UsuarioSeleccionado?.CodigoUsuario === usuario.CodigoUsuario) {
          this.nuevoUsuarioFormulario();
        }
        this.cargarUsuarios();
      },
      error: (error: unknown) => this.alertaServicio.MostrarError(error)
    });
  }

  cargarRoles(): void {
    this.Cargando = true;
    this.MensajeError = '';
    this.rolServicio.Listado().subscribe({
      next: (respuesta) => {
        const filas = respuesta.data;
        if (!Array.isArray(filas)) {
          this.MensajeError = respuesta.message || 'El servidor devolvió un listado de roles no válido.';
          this.Roles = [];
        } else {
          this.Roles = filas
            .map((fila) => this.normalizarRol(fila))
            .filter((rol): rol is RolDatos => rol !== null);
          this.PaginaRoles = Math.min(this.PaginaRoles, this.TotalPaginasRoles);
        }
        this.Cargando = false;
      },
      error: (error: unknown) => {
        this.MensajeError = this.obtenerMensajeError(error);
        this.Cargando = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  iniciarNuevo(): void {
    this.RolSeleccionado = null;
    this.NombreRol = '';
    this.Estatus = 1;
    this.NombresRecurso = [];
    this.ModificarPermisos = false;
    this.MensajeError = '';
    this.ModalAbierto = null;
  }

  editarRol(rol: RolDatos): void {
    this.RolSeleccionado = rol;
    this.NombreRol = rol.NombreRol;
    this.Estatus = rol.Estatus;
    this.NombresRecurso = [];
    this.ModificarPermisos = false;
    this.MensajeError = '';
    this.ModalAbierto = 'roles';
  }

  async eliminarRol(rol: RolDatos): Promise<void> {
    const confirmado = await this.alertaServicio.Confirmacion(
      '¿Eliminar rol?',
      `Se eliminará "${rol.NombreRol}" junto con sus relaciones de permisos. Si hay usuarios asociados, el backend podría impedir la eliminación.`
    );
    if (!confirmado) {
      return;
    }

    this.EliminandoRol = rol.CodigoRol;
    this.rolServicio.Eliminar(rol.CodigoRol).subscribe({
      next: (respuesta) => {
        this.EliminandoRol = null;
        if (respuesta.success === false) {
          this.alertaServicio.MostrarAlerta(respuesta.message || 'No se pudo eliminar el rol.');
          return;
        }
        this.alertaServicio.MostrarExito(respuesta.message || 'El rol se eliminó correctamente.');
        if (this.RolSeleccionado?.CodigoRol === rol.CodigoRol) {
          this.iniciarNuevo();
        }
        this.cargarRoles();
      },
      error: (error: unknown) => {
        this.EliminandoRol = null;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  cambiarPaquete(nombre: PaqueteRol, seleccionado: boolean): void {
    if (seleccionado && !this.NombresRecurso.includes(nombre)) {
      this.NombresRecurso = [...this.NombresRecurso, nombre];
    } else if (!seleccionado) {
      this.NombresRecurso = this.NombresRecurso.filter((paquete) => paquete !== nombre);
    }
  }

  tienePaquete(nombre: PaqueteRol): boolean {
    return this.NombresRecurso.includes(nombre);
  }

  guardar(): void {
    const nombre = this.NombreRol.trim();
    if (!nombre) {
      this.MensajeError = 'Escribe el nombre del rol.';
      return;
    }

    if (!this.RolSeleccionado && this.NombresRecurso.length === 0) {
      this.MensajeError = 'Selecciona al menos un paquete de permisos para crear el rol.';
      return;
    }

    if (this.RolSeleccionado && this.ModificarPermisos && this.NombresRecurso.length === 0) {
      this.MensajeError = 'Selecciona al menos un paquete para reemplazar los permisos actuales.';
      return;
    }

    const datos: RolGuardar = { NombreRol: nombre, Estatus: Number(this.Estatus) };
    if (!this.RolSeleccionado || this.ModificarPermisos) {
      datos.NombresRecurso = [...this.NombresRecurso];
    }

    this.Guardando = true;
    this.MensajeError = '';
    const solicitud = this.RolSeleccionado
      ? this.rolServicio.Editar(this.RolSeleccionado.CodigoRol, datos)
      : this.rolServicio.Crear(datos);

    solicitud.subscribe({
      next: (respuesta) => {
        if (respuesta.success === false) {
          this.MensajeError = respuesta.message || 'No se pudo guardar el rol.';
          this.Guardando = false;
          this.alertaServicio.MostrarAlerta(this.MensajeError);
          return;
        }

        this.alertaServicio.MostrarExito(
          respuesta.message || (this.RolSeleccionado ? 'El rol se actualizó correctamente.' : 'El rol se creó correctamente.')
        );
        this.Guardando = false;
        this.iniciarNuevo();
        this.PaginaRoles = 1;
        this.cargarRoles();
      },
      error: (error: unknown) => {
        this.MensajeError = this.obtenerMensajeError(error);
        this.Guardando = false;
        this.alertaServicio.MostrarError(error);
      }
    });
  }

  private normalizarRol(valor: unknown): RolDatos | null {
    if (!valor || typeof valor !== 'object') {
      return null;
    }
    const registro = valor as Record<string, unknown>;
    const codigoRol = Number(registro['codigoRol'] ?? registro['CodigoRol']);
    const nombreRol = registro['nombreRol'] ?? registro['NombreRol'];
    const estatus = Number(registro['estatus'] ?? registro['Estatus']);
    if (!Number.isFinite(codigoRol) || typeof nombreRol !== 'string' || !Number.isFinite(estatus)) {
      return null;
    }
    return { CodigoRol: codigoRol, NombreRol: nombreRol, Estatus: estatus };
  }

  private normalizarEmpresa(valor: unknown): EmpresaConfiguracion | null {
    if (!valor || typeof valor !== 'object') {
      return null;
    }
    const registro = valor as Record<string, unknown>;
    const codigoEmpresa = Number(registro['codigoEmpresa'] ?? registro['CodigoEmpresa']);
    const nombreEmpresa = registro['nombreEmpresa'] ?? registro['NombreEmpresa'];
    const estatus = Number(registro['estatus'] ?? registro['Estatus']);
    if (!Number.isFinite(codigoEmpresa) || typeof nombreEmpresa !== 'string' || !Number.isFinite(estatus)) {
      return null;
    }
    return {
      CodigoEmpresa: codigoEmpresa,
      NombreEmpresa: nombreEmpresa,
      Direccion: this.texto(registro['direccion'] ?? registro['Direccion']),
      Eslogan: this.texto(registro['eslogan'] ?? registro['Eslogan']),
      Celular: this.texto(registro['celular'] ?? registro['Celular']),
      Estatus: estatus
    };
  }

  private normalizarUsuario(valor: unknown): UsuarioConfiguracion | null {
    if (!valor || typeof valor !== 'object') {
      return null;
    }
    const registro = valor as Record<string, unknown>;
    const codigoUsuario = Number(registro['codigoUsuario'] ?? registro['CodigoUsuario']);
    const nombreUsuario = registro['nombreUsuario'] ?? registro['NombreUsuario'];
    const estatus = Number(registro['estatus'] ?? registro['Estatus']);
    if (!Number.isFinite(codigoUsuario) || typeof nombreUsuario !== 'string' || !Number.isFinite(estatus)) {
      return null;
    }
    const codigoEmpresa = Number(registro['codigoEmpresa'] ?? registro['CodigoEmpresa']);
    const codigoRol = Number(registro['codigoRol'] ?? registro['CodigoRol']);
    return {
      CodigoUsuario: codigoUsuario,
      CodigoEmpresa: Number.isFinite(codigoEmpresa) && codigoEmpresa > 0 ? codigoEmpresa : undefined,
      CodigoRol: Number.isFinite(codigoRol) && codigoRol > 0 ? codigoRol : undefined,
      NombreUsuario: nombreUsuario,
      Estatus: estatus
    };
  }

  private texto(valor: unknown): string {
    return typeof valor === 'string' ? valor : '';
  }

  private obtenerMensajeError(error: unknown): string {
    if (!error || typeof error !== 'object') {
      return 'No se pudo completar la solicitud. Intenta nuevamente.';
    }
    const errorObj = error as Record<string, unknown>;
    const cuerpo = errorObj['error'];
    if (cuerpo && typeof cuerpo === 'object') {
      const cuerpoObj = cuerpo as Record<string, unknown>;
      const detalle = cuerpoObj['error'];
      if (detalle && typeof detalle === 'object') {
        const detalleObj = detalle as Record<string, unknown>;
        if (typeof detalleObj['message'] === 'string') {
          return detalleObj['message'];
        }
      }
      if (typeof cuerpoObj['message'] === 'string') {
        return cuerpoObj['message'];
      }
    }
    return typeof errorObj['message'] === 'string'
      ? errorObj['message']
      : 'No se pudo completar la solicitud. Intenta nuevamente.';
  }
}
