export class Dropdown {
  constructor() {
    this.toggleButton = document.getElementById('userDropdownToggle');
    this.menu = document.getElementById('userDropdownMenu');
    this.logoutButton = document.getElementById('logout');

    if (!this.toggleButton || !this.menu || !this.logoutButton) {
      console.error("Dropdown: Não foi possível encontrar os elementos necessários (botão, menu ou botão de logout).");
      return;
    }

    this.toggle = this.toggle.bind(this);
    this.handleClickOutside = this.handleClickOutside.bind(this);
    this.handleLogout = this.handleLogout.bind(this);

    this.toggleButton.addEventListener('click', this.toggle);
    this.logoutButton.addEventListener('click', this.handleLogout);
  }

  toggle(event) {
    event.stopPropagation();
    const isActive = this.menu.classList.toggle('show');

    if (isActive) {
      document.addEventListener('click', this.handleClickOutside);
    } else {
      document.removeEventListener('click', this.handleClickOutside);
    }
  }

  handleClickOutside(event) {
    if (!this.toggleButton.contains(event.target) && !this.menu.contains(event.target)) {
      this.menu.classList.remove('show');
      document.removeEventListener('click', this.handleClickOutside);
    }
  }

  handleLogout(event) {
    event.preventDefault();
    console.log("Redirecionando para a página de login...");
    window.location.href = 'login.html';
  }
}