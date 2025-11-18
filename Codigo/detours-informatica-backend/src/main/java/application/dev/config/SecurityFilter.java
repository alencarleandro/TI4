package application.dev.config; // Garanta que este é o pacote correto

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
public class SecurityFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        List<String> publicEndpoints = Arrays.asList(
                "/",
                "/auth/login",
                "/detours/cadastro",
                "/detours/recuperar-senha",
                "/h2-console" // <-- A rota do console está aqui
        );

        String requestPath = request.getRequestURI();

        boolean isPublicEndpoint = publicEndpoints.stream().anyMatch(p -> requestPath.startsWith(p));

        if (isPublicEndpoint) {
            filterChain.doFilter(request, response);
            return;
        }

        // =================================================================================
        // Se a rota NÃO for pública, a sua lógica de validação de token JWT entra aqui.
        // (O código abaixo é um exemplo, mantenha a sua lógica original de validação)
        // =================================================================================

        /*
        var token = this.recoverToken(request);
        if (token != null) {
            var subject = tokenService.validateToken(token);
            UserDetails user = usuarioRepository.findByEmail(subject);

            var authentication = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
        */

        filterChain.doFilter(request, response);
    }

    // (Opcional) Exemplo de como o método recoverToken poderia ser
    /*
    private String recoverToken(HttpServletRequest request){
        var authHeader = request.getHeader("Authorization");
        if(authHeader == null) return null;
        return authHeader.replace("Bearer ", "");
    }
    */
}