import {Component, OnInit} from '@angular/core';
import {BaseDirective, OPTIONS} from '../../../../base.directive';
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
import {apiErrorMessage} from '../../../../shared/http/api-error';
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
  }

  /** Ao editar, carrega o funcionário e também a foto já cadastrada no usuário dele. */
  public override updateFG(): void {
    const id: string = this.activateRoute.split('/').pop();
    this.getHttp({id}).subscribe({
      next: r => {
        this.data = r;
        this.fbGroup.patchValue(r);
        this.loadSavedFace(r.user?.id ?? r.user);
      },
      error: err => this.toastService.showToast(apiErrorMessage(err, 'Não foi possível carregar o registro.'), 'error')
    });
  }

  private loadSavedFace(userId: number | null): void {
    if (!userId) return;
    this.userApi.getHttp({id: userId}).subscribe((user: any) => {
      if (user?.face_images) {
        this.capturedFaceBase64 = user.face_images;
        this.capturedFacePreview = `data:image/jpeg;base64,${user.face_images}`;
      }
    });
  }

  private getUsers(): void {
    this.userApi.getHttp({ limit: 100 })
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
    const body: any = this.fbGroup.getRawValue();

    // No onSubmit do Employee, não enviamos face_images pois elas pertencem ao User
    // Elas já foram enviadas via saveFaceToUser ou serão enviadas se for um novo cadastro
    // Se for um novo funcionário, precisamos garantir que o User seja criado primeiro ou enviado junto
    
    this.postOrPatch(params, body);
  }
}
