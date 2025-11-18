package application.dev.service;

import application.dev.repository.OrdemDeServicoRepository;
import application.dev.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrdemDeServicoRepository osRepository;
    private final UsuarioRepository usuarioRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // 1. Calcula a data de "30 dias atrás" aqui no Java
        LocalDate trintaDiasAtras = LocalDate.now().minusDays(30);

        // 2. KPIs Principais
        stats.put("kpiOrcamentosPendentes", osRepository.countOrcamentosPendentes());
        stats.put("kpiAguardandoPagamento", osRepository.sumTotalAguardandoPagamento());

        // ================================================================
        // CORREÇÃO DO ERRO 'cannot find symbol' APLICADA AQUI
        // ================================================================
        // O método se chama 'sumFaturamentoDesde' e espera uma data.
        stats.put("kpiFaturamentoMes", osRepository.sumFaturamentoDesde(trintaDiasAtras));
        // ================================================================

        stats.put("kpiNovosClientesMes", usuarioRepository.countNovosClientesDesde(trintaDiasAtras));

        // 3. Listas de Ação Rápida
        stats.put("listaNovasSolicitacoes", osRepository.findTop5NovasSolicitacoes());
        stats.put("listaProntasParaEntrega", osRepository.findTop5ProntasParaEntrega());

        // 4. Dados para Gráficos
        stats.put("chartPedidosPorStatus", osRepository.countPedidosPorStatus());
        stats.put("chartServicosPopulares", osRepository.findTop5ServicosPopulares());

        return Map.of("success", true, "stats", stats);
    }
}