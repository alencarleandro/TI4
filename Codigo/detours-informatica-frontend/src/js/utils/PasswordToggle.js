export class PasswordToggle {
    constructor(containerElement) {
        this.container = containerElement;
        this.input = this.container.querySelector('input[type="password"], input[type="text"]');
        this.toggleButton = this.container.querySelector('.password-toggle-btn');

        // Ícones SVG para os dois estados
        this.svgEye = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
        this.svgEyeOff = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`;

        if (this.input && this.toggleButton) {
            this.toggleVisibility = this.toggleVisibility.bind(this);
            this.toggleButton.addEventListener('click', this.toggleVisibility);
            // Inicia com o ícone de olho aberto
            this.toggleButton.innerHTML = this.svgEye;
        }
    }

    toggleVisibility() {
        const currentType = this.input.getAttribute('type');
        
        if (currentType === 'password') {
            this.input.setAttribute('type', 'text');
            this.toggleButton.innerHTML = this.svgEyeOff; // Ícone de olho cortado
        } else {
            this.input.setAttribute('type', 'password');
            this.toggleButton.innerHTML = this.svgEye; // Ícone de olho normal
        }
    }
}