import { supabase } from '../lib/supabase';

export interface JuliaAgendamento {
  id: string;
  nome_paciente: string;
  telefone_paciente: string;
  email_paciente?: string;
  data_solicitada: string; // formato YYYY-MM-DD
  horario_solicitado: string; // formato HH:mm
  procedimento: string;
  status: 'pending' | 'approved' | 'rejected' | 'scheduled';
  status: 'agendado' | 'confirmado' | 'cancelado' | 'realizado' | 'ausente';
  origem: 'whatsapp' | 'telegram' | 'web';
  conversa_id?: string;
  observacoes?: string;
  criado_em: string;
  atualizado_em: string;
}

/**
 * Busca agendamentos da Júl.IA
 */
export const buscarAgendamentosJulia = async (status?: string): Promise<JuliaAgendamento[]> => {
  let query = supabase
    .from('julia_agendamentos')
    .select('*')
    .order('criado_em', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Erro ao buscar agendamentos da Júl.IA: ${error.message}`);
  }

  return data || [];
};

/**
 * Atualiza status de um agendamento da Júl.IA
 */
export const atualizarStatusJulia = async (
  id: string, 
  status: 'agendado' | 'confirmado' | 'cancelado' | 'realizado' | 'ausente'
): Promise<void> => {
  const { error } = await supabase
    .from('julia_agendamentos')
    .update({ 
      status,
      atualizado_em: new Date().toISOString()
    })
    .eq('id', id);

  if (error) {
    throw new Error(`Erro ao atualizar status: ${error.message}`);
  }
};

/**
 * Transfere agendamento aprovado da Júl.IA para agenda principal
 */
export const transferirParaAgenda = async (juliaAgendamento: JuliaAgendamento): Promise<boolean> => {
  try {
    // Primeiro, buscar dados do paciente ou criar se não existir
    // (implementação simplificada - em produção seria mais robusta)
    
    // Converter horário local para UTC
    const dataHoraLocal = `${juliaAgendamento.data_solicitada} ${juliaAgendamento.horario_solicitado}`;
    const inicioUtc = convertToUTC(juliaAgendamento.data_solicitada, juliaAgendamento.horario_solicitado);
    
    // Usar a função RPC para marcar o agendamento
    const params = {
      p_clinica: 'uuid-da-clinica', // Você precisará fornecer o UUID da clínica
      p_dentista: 'uuid-do-dentista', // Você precisará implementar a lógica de seleção
      p_paciente: 'uuid-do-paciente', // Você precisará implementar busca/criação de paciente
      p_especialidade: 1, // Você precisará mapear procedimento para especialidade
      p_inicio: inicioUtc,
      p_duracao: 60, // duração padrão, pode ser configurável
      p_nome_consulta: juliaAgendamento.procedimento,
      p_origem: 'julia' as const
    };

    const resultado = await marcarAgendamento(params);
    
    if (resultado.reservado) {
      // Atualizar status do agendamento da Júl.IA para 'scheduled'
      await atualizarStatusJulia(juliaAgendamento.id, 'scheduled');
      return true;
    } else {
      throw new Error(resultado.mensagem || 'Horário não disponível');
    }
  } catch (error) {
    console.error('Erro ao transferir agendamento:', error);
    throw error;
  }
};

// Importar função do appointmentService
import { marcarAgendamento } from './appointmentService';
import { convertToUTC } from '../utils/timezone';