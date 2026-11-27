import {Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {MATERIAL_MODULES} from '../../imports/modules';
import type * as Leaflet from 'leaflet';
import {LocatedRecord, mapsUrl, PunchLocation, PUNCHES} from '../../../models/punch-location';

interface PunchPoint {
  label: string;
  color: string;
  time: string;
  location: PunchLocation;
  url: string;
}

/**
 * Mapa (OpenStreetMap via Leaflet) com um alfinete por marcação do registro de jornada,
 * o círculo de precisão do GPS e a lista de horários com link para o Google Maps.
 */
@Component({
  selector: 'app-punch-map',
  imports: [...MATERIAL_MODULES, DecimalPipe],
  templateUrl: './punch-map.html',
  styleUrl: './punch-map.scss'
})
export class PunchMap implements OnChanges, OnDestroy {
  @Input() record: LocatedRecord | null = null;

  public points: PunchPoint[] = [];
  private mapEl?: HTMLDivElement;
  private map?: Leaflet.Map;
  private renderId = 0;
  private resizeObserver?: ResizeObserver;

  /** O contêiner do mapa só existe quando há pontos (@if): desenha ao aparecer. */
  @ViewChild('mapEl') set mapElRef(ref: ElementRef<HTMLDivElement> | undefined) {
    if (ref?.nativeElement === this.mapEl) return;
    this.mapEl = ref?.nativeElement;
    this.resizeObserver?.disconnect();
    if (!this.mapEl) {
      this.map?.remove();
      this.map = undefined;
      return;
    }
    // Em diálogos o contêiner nasce com tamanho 0; recalcula quando ganha tamanho.
    this.resizeObserver = new ResizeObserver(() => this.map?.invalidateSize());
    this.resizeObserver.observe(this.mapEl);
    this.render();
  }

  public ngOnChanges(): void {
    this.points = PUNCHES
      .filter(p => this.record?.locations?.[p.key])
      .map(p => {
        const location = this.record!.locations![p.key]!;
        return {label: p.label, color: p.color, time: (this.record?.[p.key] ?? '').slice(0, 5), location, url: mapsUrl(location)};
      });
    this.render();
  }

  public ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.map?.remove();
  }

  private async render(): Promise<void> {
    if (!this.mapEl || !this.points.length) return;
    const id = ++this.renderId;
    // Carregado sob demanda: o Leaflet (~150 kB) não entra no bundle inicial.
    const L = await import('leaflet');
    if (id !== this.renderId || !this.mapEl) return;
    this.map?.remove();
    const map = L.map(this.mapEl, {scrollWheelZoom: false});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
    }).addTo(map);

    const bounds = L.latLngBounds([]);
    this.points.forEach((point, i) => {
      const latLng = L.latLng(point.location.latitude, point.location.longitude);
      if (point.location.accuracy) {
        L.circle(latLng, {radius: point.location.accuracy, color: point.color, weight: 1, fillOpacity: 0.08}).addTo(map);
      }
      L.marker(latLng, {
        icon: L.divIcon({
          className: 'punch-pin',
          html: `<span style="background:${point.color}"><b>${i + 1}</b></span>`,
          iconSize: [28, 28],
          // ponta do alfinete (canto girado em -45°) fica ~20 px abaixo do centro
          iconAnchor: [14, 34],
        }),
        title: `${point.label} ${point.time}`,
      }).bindTooltip(`${point.label} · ${point.time}`).addTo(map);
      bounds.extend(latLng);
    });
    map.fitBounds(bounds, {padding: [40, 40], maxZoom: 17});
    this.map = map;
  }
}
