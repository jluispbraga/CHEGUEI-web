import {Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  public showToast(message: string, type: string = 'default'): void {
    const toast = this.createToastElement(message, type);
    document.body.appendChild(toast);
    const duration = 3000;
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        toast.remove();
      }, 500);
    }, duration);
  }

  private createToastElement(message: string, type: string): HTMLElement {
    const toast = document.createElement('div');

    const iconElement = document.createElement('span');
    iconElement.style.marginRight = '8px';
    this.setIcon(iconElement, type);

    const messageElement = document.createElement('span');
    messageElement.textContent = message;

    toast.appendChild(iconElement);
    toast.appendChild(messageElement);

    Object.assign(toast.style, {
      position: 'fixed',
      top: '1%',
      left: '94%',
      transform: 'translateX(-50%)',
      padding: '10px 20px',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
      zIndex: '1000',
      opacity: '1',
      transition: 'opacity 0.5s ease',
      width: '170px',
      fontSize: '1rem',
      fontFamily: '"Roboto Regular", sans-serif',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    });

    toast.addEventListener('click', () => toast.remove());

    this.setToastStyle(toast, type);
    return toast;
  }

  private setToastStyle(toast: HTMLElement, type: string): void {
    const styles: { [key: string]: { backgroundColor: string; color: string } } = {
      success: { backgroundColor: '#00e226', color: '#ffffff' },
      error: { backgroundColor: '#e20000', color: '#ffffff' },
      warning: { backgroundColor: '#ff8000', color: '#ffffff' },
      default: { backgroundColor: '#000000', color: '#ffffff' }
    };

    const style = styles[type] || styles['default'];
    toast.style.backgroundColor = style.backgroundColor;
    toast.style.color = style.color;
  }

  private setIcon(iconElement: HTMLElement, type: string): void {
    const icons: { [key: string]: string } = {
      success: '✔',
      error: 'X',
      warning: '⚠',
      default: 'ℹ'
    };

    iconElement.textContent = icons[type] || icons['default'];
  }
}
