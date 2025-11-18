// src/js/utils/formatters.js

export function formatarStatusParaExibicao(status) {
    if (!status) return '';

    return status.split('_') 
                 .map(palavra => 
                     palavra.charAt(0).toUpperCase() + palavra.substring(1).toLowerCase()
                 )
                 .join(' ');
}