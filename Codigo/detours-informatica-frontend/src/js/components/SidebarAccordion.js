export class SidebarAccordion {
  constructor(moduleElement) {
    this.module = moduleElement;
    this.toggleButton = this.module.querySelector('.module-toggle');
    this.submenu = this.module.querySelector('.submenu');
    
    // Calcula a altura real do submenu para a animação
    this.submenuHeight = this.submenu.scrollHeight;

    this.toggle = this.toggle.bind(this);
    this.toggleButton.addEventListener('click', this.toggle);
  }

  toggle(event) {
    event.preventDefault(); // Impede que o link '#' cause um pulo na página

    // Adiciona ou remove a classe que controla a abertura
    const isOpen = this.module.classList.toggle('is-open');

    if (isOpen) {
      // Se está abrindo, define a altura máxima para o valor real do conteúdo
      this.submenu.style.maxHeight = `${this.submenuHeight}px`;
    } else {
      // Se está fechando, volta a altura máxima para 0
      this.submenu.style.maxHeight = '0px';
    }
  }
}