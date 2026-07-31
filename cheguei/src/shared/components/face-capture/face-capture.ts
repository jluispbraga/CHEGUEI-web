import {
  Component,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MATERIAL_MODULES } from '../../imports/modules';
import { MatDialogRef } from '@angular/material/dialog';

export interface CapturedFace {
  base64: string;
}

@Component({
  selector: 'app-face-capture',
  imports: [CommonModule, ...MATERIAL_MODULES],
  templateUrl: './face-capture.html',
  styleUrl: './face-capture.scss',
})
export class FaceCapture implements OnInit, OnDestroy {
  @ViewChild('videoElement') videoRef: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasRef: ElementRef<HTMLCanvasElement>;
  @Output() faceCaptured = new EventEmitter<CapturedFace>();

  public videoDevices: MediaDeviceInfo[] = [];
  public selectedDeviceId: string = '';
  public currentFacingMode: 'user' | 'environment' = 'user';
  public capturedImage: string | null = null;
  public isStreaming = false;
  public isLoading = false;
  public errorMessage: string | null = null;

  private stream: MediaStream | null = null;

  constructor(private dialogRef: MatDialogRef<FaceCapture>) {}

  public async ngOnInit(): Promise<void> {
    await this.loadDevices();
  }

  public ngOnDestroy(): void {
    this.stopStream();
  }

  /** Enumera os dispositivos de vídeo (câmeras) disponíveis */
  public async loadDevices(): Promise<void> {
    this.errorMessage = null;
    try {
      // Uma permissão inicial é necessária para ler os labels dos dispositivos
      const tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
      tempStream.getTracks().forEach(t => t.stop());

      const devices = await navigator.mediaDevices.enumerateDevices();
      this.videoDevices = devices.filter(d => d.kind === 'videoinput');

      if (this.videoDevices.length === 0) {
        this.errorMessage = 'Nenhuma câmera encontrada no dispositivo.';
        return;
      }

      this.selectedDeviceId = this.videoDevices[0].deviceId;
      await this.startStream();
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        this.errorMessage = 'Permissão de câmera negada. Permita o acesso nas configurações do navegador.';
      } else {
        this.errorMessage = `Erro ao acessar câmera: ${err.message}`;
      }
    }
  }

  /** Inicia o stream de vídeo com o dispositivo selecionado */
  public async startStream(): Promise<void> {
    this.stopStream();
    this.capturedImage = null;
    this.isLoading = true;
    this.errorMessage = null;

    try {
      const videoConstraints: MediaTrackConstraints = this.selectedDeviceId
        ? {
            deviceId: { exact: this.selectedDeviceId },
            width: { ideal: 640 },
            height: { ideal: 480 },
          }
        : {
            facingMode: this.currentFacingMode,
            width: { ideal: 640 },
            height: { ideal: 480 },
          };

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
      });

      // O ViewChild pode não estar disponível imediatamente; usar setTimeout 0
      setTimeout(() => {
        if (this.videoRef?.nativeElement) {
          this.videoRef.nativeElement.srcObject = this.stream;
          this.videoRef.nativeElement.onloadedmetadata = () => {
            this.videoRef.nativeElement.play();
            this.isStreaming = true;
            this.isLoading = false;
          };
        }
      }, 0);
    } catch (err: any) {
      this.isLoading = false;
      this.errorMessage = `Não foi possível iniciar a câmera: ${err.message}`;
    }
  }

  /** Alterna ciclicamente entre as câmeras conectadas ou alterna o modo de câmera */
  public async switchCamera(): Promise<void> {
    if (this.videoDevices.length > 1) {
      const currentIndex = this.videoDevices.findIndex(d => d.deviceId === this.selectedDeviceId);
      const nextIndex = (currentIndex + 1) % this.videoDevices.length;
      this.selectedDeviceId = this.videoDevices[nextIndex].deviceId;
    } else {
      this.currentFacingMode = this.currentFacingMode === 'user' ? 'environment' : 'user';
      this.selectedDeviceId = '';
    }
    await this.startStream();
  }

  /** Troca de câmera quando o usuário seleciona outro dispositivo */
  public async onDeviceChange(deviceId: string): Promise<void> {
    this.selectedDeviceId = deviceId;
    await this.startStream();
  }

  /** Captura o frame atual do vídeo e gera um Base64 */
  public capturePhoto(): void {
    if (!this.videoRef?.nativeElement || !this.canvasRef?.nativeElement) return;

    const video = this.videoRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    this.capturedImage = canvas.toDataURL('image/jpeg', 0.9);
    // Remove o prefixo "data:image/jpeg;base64," para enviar só o base64 puro
  }

  /** Descarta a foto e volta ao preview */
  public retakePhoto(): void {
    this.capturedImage = null;
  }

  /** Confirma a foto e emite o evento para o componente pai */
  public confirmPhoto(): void {
    if (!this.capturedImage) return;

    // Remove o prefixo data URL
    const base64 = this.capturedImage.split(',')[1];
    this.faceCaptured.emit({ base64 });
    this.dialogRef.close({ base64 });
  }

  /** Cancela e fecha o modal */
  public cancel(): void {
    this.dialogRef.close(null);
  }

  private stopStream(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    this.isStreaming = false;
  }
}
