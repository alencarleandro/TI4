package application.dev.service;

import application.dev.dto.EnderecoDTO;
import application.dev.interfaces.IMensageiroSpring;
import application.dev.model.Endereco;
import application.dev.model.Usuario;
import application.dev.repository.EnderecoRepository;
import application.dev.repository.UsuarioRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EnderecoService implements IMensageiroSpring {

    private final EnderecoRepository enderecoRepository;
    private final UsuarioRepository usuarioRepository;

    /**
     * Cria um novo endereço completo
     */
    public ResponseEntity<Map<String, Object>> m_create(@Valid EnderecoDTO request) {
        Map<String, Object> response = new HashMap();
        try {
            if (request.getCep() == null || request.getCep().isEmpty()) {
                return errorResponse(response, "O CEP não pode ser nulo ou vazio.");
            }

            // Garantir campos não nulos
            request.setComplemento(request.getComplemento() != null ? request.getComplemento() : "");
            request.setBairro(request.getBairro() != null ? request.getBairro() : "");
            request.setNumero(request.getNumero() != null ? request.getNumero() : "");
            request.setCidade(request.getCidade() != null ? request.getCidade() : "");
            request.setEstado(request.getEstado() != null ? request.getEstado() : "");
            request.setRua(request.getRua() != null ? request.getRua() : "");

            Endereco endereco = m_dtoToDefault(request);
            enderecoRepository.save(endereco);

            response.put("success", true);
            response.put("message", "Endereço registrado com sucesso.");
            response.put("data", new EnderecoDTO(endereco)); // padronizado para "data"

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao registrar endereço: " + e.getMessage());
        }
    }

    /**
     * Atualiza um endereço completo
     */
    public ResponseEntity<Map<String, Object>> m_update(@Valid Map<String, Object> request) {
        Map<String, Object> response = new HashMap();
        try {
            if (!request.containsKey("id"))
                return errorResponse(response, "ID é obrigatório para atualização", HttpStatus.BAD_REQUEST);

            Endereco endereco = enderecoRepository.getReferenceById(Long.parseLong(request.get("id").toString()));

            request.forEach((chave, valor) -> {
                if (valor != null) {
                    switch (chave) {
                        case "cep" -> endereco.setCep(valor.toString());
                        case "complemento" -> endereco.setComplemento(valor.toString());
                        case "numero" -> endereco.setNumero(valor.toString());
                        case "bairro" -> endereco.setBairro(valor.toString());
                        case "cidade" -> endereco.setCidade(valor.toString());
                        case "estado" -> endereco.setEstado(valor.toString());
                        case "rua" -> endereco.setRua(valor.toString());
                    }
                }
            });

            // Garantir campos não nulos
            endereco.setComplemento(endereco.getComplemento() != null ? endereco.getComplemento() : "");
            endereco.setBairro(endereco.getBairro() != null ? endereco.getBairro() : "");
            endereco.setNumero(endereco.getNumero() != null ? endereco.getNumero() : "");
            endereco.setCidade(endereco.getCidade() != null ? endereco.getCidade() : "");
            endereco.setEstado(endereco.getEstado() != null ? endereco.getEstado() : "");
            endereco.setRua(endereco.getRua() != null ? endereco.getRua() : "");

            enderecoRepository.save(endereco);

            response.put("success", true);
            response.put("message", "Endereço atualizado com sucesso.");
            response.put("data", new EnderecoDTO(endereco)); // padronizado para "data"

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao atualizar endereço: " + e.getMessage());
        }
    }

    /**
     * Deleta um endereço
     */
    public ResponseEntity<Map<String, Object>> m_delete(String id) {
        Map<String, Object> response = new HashMap();
        try {
            Endereco endereco = enderecoRepository.getReferenceById(Long.parseLong(id));
            if (endereco == null) {
                return errorResponse(response, "Endereço não encontrado.", HttpStatus.NOT_FOUND);
            }

            Usuario usuario = endereco.getUsuario();
            if (usuario != null) {
                // Impede exclusão se for o último endereço
                if (usuario.getEnderecos().size() == 1) {
                    return errorResponse(response, "Esse endereço é o último da lista, logo não pode ser removido.", HttpStatus.BAD_REQUEST);
                }

                // Se o endereço excluído for o principal, define outro como principal
                if (usuario.getEnderecoPrincipal() != null &&
                        usuario.getEnderecoPrincipal().getId() == endereco.getId()) {

                    for (Endereco e : usuario.getEnderecos()) {
                        if (e.getId() != endereco.getId()) {
                            usuario.setEnderecoPrincipal(e);
                            break;
                        }
                    }
                    usuarioRepository.save(usuario); // salva novo principal
                }
            }

            // Remove vínculo com usuário e exclui
            endereco.setUsuario(null);
            enderecoRepository.save(endereco);
            enderecoRepository.deleteAllWithUsuarioNull();

            return successResponse(response, "Endereço excluído com sucesso.");
        } catch (Exception e) {
            return errorResponse(response, "Erro ao excluir endereço: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Lista todos os endereços de um usuário
     */
    public ResponseEntity<Map<String, Object>> m_findByUsuarioId(Long usuarioId) {
        Map<String, Object> response = new HashMap();
        try {
            List<Endereco> enderecos = enderecoRepository.findByUsuarioId(usuarioId);
            response.put("success", true);
            response.put("data", enderecos.stream().map(EnderecoDTO::new).toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao buscar endereços: " + e.getMessage());
        }
    }

    /**
     * Busca um endereço pelo ID do endereço
     */
    public ResponseEntity<Map<String, Object>> m_findById(Long enderecoId) {
        Map<String, Object> response = new HashMap();
        try {
            Endereco endereco = enderecoRepository.findById(enderecoId).orElse(null);
            if (endereco == null) {
                return errorResponse(response, "Endereço não encontrado.", HttpStatus.NOT_FOUND);
            }

            response.put("success", true);
            response.put("data", new EnderecoDTO(endereco));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao buscar endereço: " + e.getMessage());
        }
    }

    /**
     * Converte EnderecoDTO em Endereco
     */
    public Endereco m_dtoToDefault(EnderecoDTO dto) {
        Usuario usuario = null;
        if (dto.getUsuario_id() != null) {
            usuario = usuarioRepository.findById(dto.getUsuario_id()).orElse(null);
        }

        return Endereco.builder()
                .cep(dto.getCep())
                .numero(dto.getNumero())
                .complemento(dto.getComplemento())
                .bairro(dto.getBairro())
                .cidade(dto.getCidade())
                .estado(dto.getEstado())
                .rua(dto.getRua())
                .usuario(usuario)
                .build();
    }
}