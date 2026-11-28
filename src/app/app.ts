import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { DragonBallService } from './services/dragon-ball.service';
import { Personaje, RespuestaPersonajes } from './personajes';

interface EventoInstalacionPwa extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  personajes: Personaje[] = [];
  busqueda = '';
  filtroRaza = 'Todas';
  pagina = 1;
  totalPaginas = 1;
  cargando = false;
  error = '';
  imagenesVisibles = true;
  instalable = false;
  mostrarGuiaInstalacion = false;
  private eventoInstalacion: EventoInstalacionPwa | null = null;
  private readonly esIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  razas = ['Todas', 'Saiyan', 'Human', 'Namekian', 'Frieza Race', 'Android', 'Majin'];

  constructor(private dragonBallService: DragonBallService, private changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void { this.cargarPersonajes(); }

  @HostListener('window:beforeinstallprompt', ['$event'])
  prepararInstalacion(evento: Event): void {
    evento.preventDefault();
    this.eventoInstalacion = evento as EventoInstalacionPwa;
    this.instalable = true;
  }

  @HostListener('window:appinstalled')
  aplicacionInstalada(): void {
    this.instalable = false;
    this.mostrarGuiaInstalacion = false;
    this.eventoInstalacion = null;
  }

  async instalarAplicacion(): Promise<void> {
    if (!this.eventoInstalacion) {
      this.mostrarGuiaInstalacion = this.esIos && !this.mostrarGuiaInstalacion;
      return;
    }

    await this.eventoInstalacion.prompt();
    const eleccion = await this.eventoInstalacion.userChoice;
    if (eleccion.outcome === 'accepted') this.instalable = false;
    this.eventoInstalacion = null;
  }

  cargarPersonajes(): void {
    this.cargando = true;
    this.error = '';
    let respondio = false;
    const temporizador = window.setTimeout(() => {
      if (!respondio) {
        this.error = 'La API no respondió en 12 segundos. Revisa tu conexión e inténtalo de nuevo.';
        this.cargando = false;
        this.changeDetector.detectChanges();
      }
    }, 12000);
    this.dragonBallService.obtenerPersonajes().subscribe({
        next: (respuesta: RespuestaPersonajes) => {
          respondio = true;
          window.clearTimeout(temporizador);
          const texto = this.busqueda.trim().toLocaleLowerCase();
          const filtrados = (respuesta.items ?? []).filter(personaje => {
            const coincideNombre = personaje.name.toLocaleLowerCase().includes(texto);
            const coincideRaza = this.filtroRaza === 'Todas' || personaje.race === this.filtroRaza;
            return coincideNombre && coincideRaza;
          });
          this.totalPaginas = Math.max(1, Math.ceil(filtrados.length / 12));
          const inicio = (this.pagina - 1) * 12;
          this.personajes = filtrados.slice(inicio, inicio + 12);
          this.cargando = false;
          this.changeDetector.detectChanges();
        },
        error: (error: unknown) => {
          respondio = true;
          window.clearTimeout(temporizador);
          console.error('Error al consultar Dragon Ball API:', error);
          this.error = 'No se pudieron cargar los personajes. Revisa tu conexión e inténtalo de nuevo.';
          this.cargando = false;
          this.changeDetector.detectChanges();
        }
      });
  }

  buscar(): void { this.pagina = 1; this.cargarPersonajes(); }
  cambiarRaza(): void { this.pagina = 1; this.cargarPersonajes(); }
  irPagina(direccion: number): void {
    const nuevaPagina = this.pagina + direccion;
    if (nuevaPagina >= 1 && nuevaPagina <= this.totalPaginas) {
      this.pagina = nuevaPagina;
      this.cargarPersonajes();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  mostrarImagenes(): void { this.imagenesVisibles = !this.imagenesVisibles; }
}
