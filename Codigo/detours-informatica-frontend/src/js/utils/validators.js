// ==============================
// Função auxiliar para mostrar erro no campo
// ==============================
export function mostrarErro(input, mensagem) {
  const container = input.closest('.form-group');

  if (!container) return;

  let erroEl = container.querySelector('.erro-validacao');
  if (!erroEl) {
    erroEl = document.createElement('div');
    erroEl.className = 'erro-validacao';
    erroEl.style.color = 'red';
    erroEl.style.fontSize = '0.85rem';
    erroEl.style.marginTop = '4px';
    container.appendChild(erroEl);
  }
  erroEl.textContent = mensagem;
}

// ==============================
// Função auxiliar para limpar erro
// ==============================
export function limparErro(input) {
  if (!input) return;
  const container = input.closest('.form-group');
  if (!container) return;
  const erroEl = container.querySelector('.erro-validacao');
  if (erroEl) erroEl.remove();
}

// ==============================
// Validador de senha forte com aviso
// ==============================
export function validarSenhaForteCampo(input) {
  const senha = input.value || '';
  const requisitos = [];

  if (senha.length < 8) requisitos.push("mínimo 8 caracteres");
  if (!/[A-Z]/.test(senha)) requisitos.push("uma letra maiúscula");
  if (!/[a-z]/.test(senha)) requisitos.push("uma letra minúscula");
  if (!/[0-9]/.test(senha)) requisitos.push("um número");

  // Aceita qualquer caractere não alfanumérico como "especial", incluindo símbolos Unicode.
  if (!/[^\p{L}\p{N}]/u.test(senha)) requisitos.push("um caractere especial (ex: !@#$%-, . ;, /, ~, etc.)");

  if (requisitos.length > 0) {
    mostrarErro(input, `A senha precisa ter: ${requisitos.join(", ")}`);
    return false;
  } else {
    limparErro(input);
    return true;
  }
}

// ==============================
// Validador de senha de confirmação com aviso
// ==============================
export function validarConfirmacaoSenha(inputConfirmacao) {
  let idSenhaOriginal;

  if (inputConfirmacao.id === 'editConfirmarSenha') {
    idSenhaOriginal = 'editSenha'; // Gerenciar Clientes
  } else if (inputConfirmacao.id === 'confirmarsenhaPJ') {
    idSenhaOriginal = 'senhaPJ'; // Cadastro de Pessoa Jurídica
  } else {
    idSenhaOriginal = 'senha'; // Cadastro de Pessoa Física
  }

  const inputSenhaOriginal = document.getElementById(idSenhaOriginal);

  if (!inputSenhaOriginal) {
    mostrarErro(inputConfirmacao, "Erro interno: campo de senha original não encontrado.");
    return false;
  }

  if (inputSenhaOriginal.value !== inputConfirmacao.value) {
    mostrarErro(inputConfirmacao, "As senhas não conferem.");
    return false;
  }

  limparErro(inputConfirmacao);
  return true;
}

// ==============================
// Validador de email com aviso
// ==============================
export function validarEmailCampo(input) {
  const email = input.value;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!regex.test(email)) {
    mostrarErro(input, "Email inválido.");
    return false;
  } else {
    limparErro(input);
    return true;
  }
}

// ==============================
// Validador de campo vazio com aviso
// ==============================
export function validarCampoVazio(input) {
  if (!input.value || input.value.trim() === "") {
    mostrarErro(input, `${input.placeholder || "Campo"} não pode estar vazio.`);
    return false;
  } else {
    limparErro(input);
    return true;
  }
}

// ==============================
// Validador de CPF com aviso
// ==============================
export function validarCPFCampo(input) {
  const cpf = input.value.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
    mostrarErro(input, "CPF inválido.");
    return false;
  }
  let soma = 0;
  for (let i = 0; i < 9; i++) soma += parseInt(cpf[i]) * (10 - i);
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== parseInt(cpf[9])) { mostrarErro(input, "CPF inválido."); return false; }
  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(cpf[i]) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== parseInt(cpf[10])) { mostrarErro(input, "CPF inválido."); return false; }
  limparErro(input);
  return true;
}

// ==============================
// Validador de CNPJ com aviso
// ==============================
export function validarCNPJCampo(input) {
  const cnpj = input.value.replace(/\D/g, '');
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) {
    mostrarErro(input, "CNPJ inválido.");
    return false;
  }
  let tamanho = cnpj.length - 2;
  let numeros = cnpj.substring(0, tamanho);
  let digitos = cnpj.substring(tamanho);
  let soma = 0, pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
    if (pos < 2) pos = 9;
  }
  let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  if (resultado !== parseInt(digitos.charAt(0))) { mostrarErro(input, "CNPJ inválido."); return false; }
  tamanho = tamanho + 1;
  numeros = cnpj.substring(0, tamanho);
  soma = 0; pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
    if (pos < 2) pos = 9;
  }
  resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
  if (resultado !== parseInt(digitos.charAt(1))) { mostrarErro(input, "CNPJ inválido."); return false; }
  limparErro(input);
  return true;
}

// ==============================
// Validador de telefone com aviso
// ==============================
export function validarTelefoneCampo(input) {
  const telefoneLimpo = input.value.replace(/\D/g, '');

  if (telefoneLimpo.length >= 10 && telefoneLimpo.length <= 11) {
    limparErro(input);
    return true;
  } else {
    mostrarErro(input, "Telefone inválido. Use DDD + número.");
    return false;
  }
}

// ==============================
// Validador de CEP
// ==============================
export function validarCEP(inputOrValue) {
  let value;
  let inputElement = null;

  if (typeof inputOrValue === 'string') {
    value = inputOrValue;
  } else if (inputOrValue && inputOrValue.value !== undefined) {
    inputElement = inputOrValue;
    value = inputOrValue.value;
  } else {
    return false;
  }

  const cep = value.replace(/\D/g, '');
  const valido = /^\d{8}$/.test(cep);

  if (!valido) {
    if (inputElement) mostrarErro(inputElement, "CEP inválido. Use 8 dígitos (ex: 12345-678).");
    return false;
  } else {
    if (inputElement) {
      limparErro(inputElement);
      inputElement.value = cep.replace(/(\d{5})(\d{3})/, '$1-$2');
    }
    return true;
  }
}

