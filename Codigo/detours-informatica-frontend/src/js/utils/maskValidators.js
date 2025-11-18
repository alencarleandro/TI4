import { validarCPFCampo as validarCPF, validarCNPJCampo as validarCNPJ, validarCEP, validarTelefoneCampo as validarTelefone, mostrarErro, limparErro } from './validators.js';

// ==============================
//  Adiciona máscara e validação em tempo real
// ==============================
export function aplicarMascara(input, tipo) {
  input.addEventListener('input', () => {
    let valor = input.value.replace(/\D/g, ''); // remove tudo que não é número

    if (tipo === 'cpf') {
      // Mascara: 000.000.000-00
      valor = valor.substring(0, 11);
      valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
      valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
      valor = valor.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      input.value = valor;

    } else if (tipo === 'cnpj') {
      // Mascara: 00.000.000/0000-00
      valor = valor.substring(0, 14);
      valor = valor.replace(/^(\d{2})(\d)/, '$1.$2');
      valor = valor.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
      valor = valor.replace(/\.(\d{3})(\d)/, '.$1/$2');
      valor = valor.replace(/(\d{4})(\d{1,2})$/, '$1-$2');
      input.value = valor;

    } else if (tipo === 'cep') {
      // Mascara: 00000-000
      valor = valor.substring(0, 8);
      valor = valor.replace(/(\d{5})(\d)/, '$1-$2');
      input.value = valor;

    }else if (tipo === 'telefone') {
      valor = valor.substring(0, 11);
      
      // Formato (00) 0000-0000 ou (00) 00000-0000
      valor = valor.replace(/^(\d{2})(\d)/, '($1) $2'); 
      if (valor.length > 9) { // Se for celular (com 9 dígitos)
        valor = valor.replace(/(\d{5})(\d{4})$/, '$1-$2');
      } else { // Se for fixo
        valor = valor.replace(/(\d{4})(\d{4})$/, '$1-$2');
      }
      
      input.value = valor;
    }
  });

  // Adiciona validação ao sair do campo
  input.addEventListener('blur', async () => {
    let fnValidadora;
    if (tipo === 'cpf') fnValidadora = validarCPF;
    else if (tipo === 'cnpj') fnValidadora = validarCNPJ;
    else if (tipo === 'cep') fnValidadora = validarCEP;
    else if (tipo === 'telefone') fnValidadora = validarTelefone;
    else return;

    const resultado = await Promise.resolve(fnValidadora(input));

    if (!resultado) {mostrarErro(input, 'Valor inválido.');}
    else {
      limparErro(input); // Garante que o erro seja limpo se a validação passar.
    }
  });
}
