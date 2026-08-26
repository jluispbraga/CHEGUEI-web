import {Component, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS, TYPE_EVENT} from '../../../../base.directive';
import {Employee} from '../../../../models/employee';
import {FormBuilder, Validators} from '@angular/forms';
import {MATERIAL_MODULES} from '../../../../shared/imports/modules';
import {URLS} from '../../../../URLS';
import {SHARED_COMPONENTS} from '../../../../shared/imports/components';
import {User} from '../../../../models/usuario';
import {BaseService} from '../../../../shared/baseService';
import {OptionPaginatedResult} from '../../../../shared/components/autocomplete/autocomplete';
import {Enterprise} from '../../../../models/enterprise';
import {MatDialog} from '@angular/material/dialog';
import {FaceCapture, CapturedFace} from '../../../../shared/components/face-capture/face-capture';

const confComponent: OPTIONS = {
  endpoint: URLS.EMPLOYEE,
  hasEditPage: true,
}

@Component({
  selector: 'app-employees-item',
  imports: [
    ...MATERIAL_MODULES,
    ...SHARED_COMPONENTS
  ],
  templateUrl: './employees-item.html',
  styleUrl: './employees-item.scss'
})
export class EmployeesItem extends BaseDirective<Employee> implements OnInit {

  public userApi: BaseService<User>;
  public users: OptionPaginatedResult;

  public enterpriseApi: BaseService<Enterprise>;
  public enterprises: OptionPaginatedResult;

  /** ID do usuário selecionado no autocomplete (para enviar a foto) */
  public selectedUserId: number | null = null;

  /** Preview da imagem capturada (data URL) */
  public capturedFacePreview: string | null = null;

  /** Base64 puro da imagem (sem prefixo) para enviar à API */
  public capturedFaceBase64: string | null = null;

  public isSavingFace = false;

  constructor(private fb: FormBuilder, private dialog: MatDialog) {
    super(confComponent);
    this.userApi = new BaseService<User>(URLS.USER);
    this.enterpriseApi = new BaseService<Enterprise>(URLS.ENTERPRISE);
    this.fbGroup = this.fb.group({
      user: [null, [Validators.required]],
      enterprise: [null, [Validators.required]],
      cpf: [null],
      role: [null],
      base_salary: [0.0],
      transport_voucher: [false],
      transport_voucher_daily_rate: [0.0],
      transport_voucher_discount_percentage: [6.0],
    });
  }

  public override ngOnInit(): void {
    super.ngOnInit();
    this.getUsers();
    this.getEnterprise();

    this.fbGroup.get('user')?.valueChanges.subscribe((userVal: any) => {
      const uId = typeof userVal === 'object' ? userVal?.id : userVal;
      if (uId && uId !== this.selectedUserId) {
        this.selectedUserId = uId;
        this.loadUserFace(uId);
      }
    });
  }

  public override updateFG(): void {
    const id: string = this.getIdFromRoute();
    if (!id) return;
    this.getHttp({id}).subscribe((r: any) => {
      if (!r) return;
      this.data = r;
      this.fbGroup.patchValue(r);
      const userId = typeof r?.user === 'object' ? r.user?.id : r?.user;
      if (userId) {
        this.selectedUserId = userId;
        this.loadUserFace(userId);
      }
    });
  }

  public loadUserFace(userId: number): void {
    if (!userId) return;
    this.userApi.getHttp({id: userId}).subscribe((user: any) => {
      if (user?.face_images) {
        this.capturedFaceBase64 = user.face_images;
        this.capturedFacePreview = user.face_images.startsWith('data:')
          ? user.face_images
          : `data:image/jpeg;base64,${user.face_images}`;
      } else {
        this.capturedFacePreview = null;
        this.capturedFaceBase64 = null;
      }
    });
  }

  private getUsers(): void {
    this.userApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.users = r;
      });
  }

  private getEnterprise(): void {
    this.enterpriseApi.getHttp()
      .subscribe((r: OptionPaginatedResult): void => {
        this.enterprises = r;
      });
  }

  /** Abre o modal de captura de rosto */
  public openFaceCapture(): void {
    const dialogRef = this.dialog.open(FaceCapture, {
      width: '580px',
      height: 'auto',
      maxHeight: '90vh',
      disableClose: true,
      panelClass: 'face-capture-dialog',
    });

    dialogRef.afterClosed().subscribe((result: CapturedFace | null) => {
      if (result?.base64) {
        this.capturedFaceBase64 = result.base64;
        this.capturedFacePreview = `data:image/jpeg;base64,${result.base64}`;

        // Obtém o valor atual do campo 'user' do formulário
        const currentUserValue = this.fbGroup.get('user')?.value;
        const userId = currentUserValue?.id || currentUserValue || this.selectedUserId;

        if (userId) {
          this.saveFaceToUser(userId);
        } else {
          this.toastService.showToast(
            'Foto capturada! Selecione o funcionário e salve para registrar o rosto.',
            'success'
          );
        }
      }
    });
  }

  /** Envia a imagem capturada para a API do usuário selecionado */
  public saveFaceToUser(userId: any): void {
    if (!userId || !this.capturedFaceBase64) return;

    this.isSavingFace = true;
    this.userApi.patchHttp(userId, {id: userId}, {face_images: this.capturedFaceBase64})
      .subscribe({
        next: () => {
          this.isSavingFace = false;
          this.toastService.showToast('Rosto registrado com sucesso!', 'success');
        },
        error: () => {
          this.isSavingFace = false;
          this.toastService.showToast('Erro ao registrar rosto.', 'error');
        }
      });
  }

  /** Limpa a foto capturada */
  public clearFace(): void {
    this.capturedFacePreview = null;
    this.capturedFaceBase64 = null;
  }

  public onSubmit(): void {
    const params = {};
    const rawBody: any = this.fbGroup.getRawValue();
    const body: any = { ...rawBody };
    if (typeof body.user === 'object' && body.user !== null) {
      body.user = body.user.id;
    }
    if (typeof body.enterprise === 'object' && body.enterprise !== null) {
      body.enterprise = body.enterprise.id;
    }

    const id = this.getIdFromRoute();
    if (this.typeEvent === TYPE_EVENT.PATCH && id) {
      this.patchHttp(id, params, body).subscribe({
        next: (): void => {
          this.toastService.showToast('Funcionário atualizado com sucesso.', 'success');
          this.navigateTo('/registration/employees');
        },
        error: (): void => {
          this.toastService.showToast('Erro ao atualizar funcionário.', 'error');
        }
      });
    } else {
      this.postHttp(params, body).subscribe({
        next: (res): void => {
          if (res) {
            this.toastService.showToast('Funcionário cadastrado com sucesso.', 'success');
            this.navigateTo('/registration/employees');
          } else {
            this.toastService.showToast('Erro ao cadastrar funcionário.', 'error');
          }
        },
        error: (): void => {
          this.toastService.showToast('Erro ao cadastrar funcionário.', 'error');
        }
      });
    }
  }
}
