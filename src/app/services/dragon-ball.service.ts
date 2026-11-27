import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { RespuestaPersonajes } from '../personajes';

@Injectable({ providedIn: 'root' })
export class DragonBallService {
  private apiUrl = 'https://dragonball-api.com/api/characters';
  constructor(private http: HttpClient) {}

  obtenerPersonajes() {
    // La API no ofrece filtros por nombre/raza. Se obtiene el catálogo y se filtra en la app.
    const parametros = new HttpParams().set('page', 1).set('limit', 100);
    return this.http.get<RespuestaPersonajes>(this.apiUrl, { params: parametros });
  }
}
