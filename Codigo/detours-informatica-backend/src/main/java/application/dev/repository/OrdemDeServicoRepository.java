package application.dev.repository;

import application.dev.model.OrdemDeServico;
import application.dev.enums.StatusOrdem; // Import necessário
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OrdemDeServicoRepository extends JpaRepository<OrdemDeServico, Long> {

    // ===================================================================
    // MÉTODOS PARA O DASHBOARD (CORRIGIDOS)
    // ===================================================================

    /**
     * KPI 1: Conta quantos orçamentos estão pendentes de análise.
     */
    @Query("SELECT COUNT(o) FROM OrdemDeServico o WHERE o.isOrcamento = true AND o.status = application.dev.enums.StatusOrdem.NOVA")
    long countOrcamentosPendentes();

    /**
     * KPI 2: Soma o valor total de orçamentos que clientes aceitaram, mas ainda não pagaram.
     * CORREÇÃO: Revertido para 'o.valorOrcamento.valor' (o caminho correto da entidade)
     * e mantido o COALESCE para evitar null.
     */
    @Query("SELECT COALESCE(SUM(o.valorOrcamento.valor), 0.0) FROM OrdemDeServico o WHERE o.status = application.dev.enums.StatusOrdem.AGUARDANDO_PAGAMENTO")
    Double sumTotalAguardandoPagamento();

    /**
     * KPI 3: Soma o faturamento de todos os pedidos concluídos (ENTREGUE) nos últimos 30 dias.
     * CORREÇÃO: Revertido para 'o.valorOrcamento.valor' (o caminho correto da entidade)
     * e mantido o COALESCE para evitar null.
     */
    @Query("SELECT COALESCE(SUM(o.valorOrcamento.valor), 0.0) FROM OrdemDeServico o WHERE o.status = application.dev.enums.StatusOrdem.ENTREGUE AND o.dataPrevistaEntrega >= :startDate")
    Double sumFaturamentoDesde(@Param("startDate") LocalDate startDate);

    /**
     * Tabela 1: Busca as 5 novas solicitações de orçamento mais recentes.
     */
    @Query(value = "SELECT * FROM ordem_de_servico o WHERE o.is_orcamento = true AND o.status = 'NOVA' ORDER BY o.data_criacao DESC LIMIT 5", nativeQuery = true)
    List<OrdemDeServico> findTop5NovasSolicitacoes();

    /**
     * Tabela 2: Busca as 5 ordens de serviço mais antigas que estão prontas para entrega.
     */
    @Query(value = "SELECT * FROM ordem_de_servico o WHERE o.status = 'PRONTA' ORDER BY o.data_prevista_entrega ASC LIMIT 5", nativeQuery = true)
    List<OrdemDeServico> findTop5ProntasParaEntrega();

    /**
     * Gráfico 1: Conta o número de pedidos em cada status operacional.
     */
    @Query("SELECT o.status, COUNT(o) FROM OrdemDeServico o WHERE o.status IN " +
            "(application.dev.enums.StatusOrdem.NOVA, application.dev.enums.StatusOrdem.EM_ANALISE, " +
            "application.dev.enums.StatusOrdem.AGUARDANDO_PAGAMENTO, application.dev.enums.StatusOrdem.EM_EXECUCAO, " +
            "application.dev.enums.StatusOrdem.PRONTA) GROUP BY o.status")
    List<Object[]> countPedidosPorStatus();

    /**
     * Gráfico 2: Conta a popularidade dos serviços (Top 5).
     * CORREÇÃO: Convertido para nativeQuery para o 'LIMIT 5' funcionar e corresponder
     * ao esquema do banco (item_servico, servico, ordem_de_servico).
     */
    @Query(value = "SELECT s.nome, COUNT(its.servico_id) as total " +
            "FROM item_servico its " +
            "JOIN servico s ON its.servico_id = s.id " +
            "JOIN ordem_de_servico os ON its.ordem_de_servico_id = os.id " +
            "WHERE os.status NOT IN ('CANCELADO', 'RECUSADO') " +
            "GROUP BY s.nome " +
            "ORDER BY total DESC " +
            "LIMIT 5", nativeQuery = true)
    List<Object[]> findTop5ServicosPopulares();

}