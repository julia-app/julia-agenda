import { supabase } from '../lib/supabase';
import bcrypt from 'bcryptjs';

export interface LoginCredentials {
  identifier: string; // email para admin, CRO para dentista, login para clínica
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email?: string;
  role: 'clinic' | 'admin' | 'dentist';
  clinicId?: string;
  dentistId?: string;
  isActive: boolean;
}

export interface ClinicInfo {
  id: string;
  nome_fantasia: string;
  email: string;
  telefone_contato: string;
  telefone_julia?: string;
  cnpj?: string;
  razao_social?: string;
  endereco?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  convenios?: any;
  plano: {
    id: number;
    nome: string;
    descricao?: string;
    preco_mensal: number;
    preco_anual?: number;
    max_dentistas?: number;
    max_agendamentos_mes?: number;
    recursos: any;
  };
}

/**
 * Autentica usuário - versão simplificada para funcionar
 */
export const authenticateUser = async (credentials: LoginCredentials): Promise<AuthUser> => {
  const { identifier, password } = credentials;

  // Para desenvolvimento/teste - aceitar credenciais hardcoded
  if (identifier === 'admin@dental.com' && password === '123456') {
    return {
      id: 'test-admin',
      name: 'Administrador de Teste',
      email: 'admin@dental.com',
      role: 'clinic',
      clinicId: 'test-clinic-id',
      isActive: true,
    };
  }

  if (identifier === 'admin@clinica.com' && password === '123456') {
    return {
      id: 'test-admin-2',
      name: 'Admin da Clínica',
      email: 'admin@clinica.com',
      role: 'admin',
      clinicId: 'test-clinic-id',
      isActive: true,
    };
  }

  if (identifier === 'CRO-SP12345' && password === '123456') {
    return {
      id: 'test-dentist',
      name: 'Dr. João Silva',
      role: 'dentist',
      clinicId: 'test-clinic-id',
      dentistId: 'test-dentist-id',
      isActive: true,
    };
  }

  // Tentar autenticação real no Supabase
  try {
    // 1. Tentar login como clínica (tabela clinicas)
    if (identifier.includes('@') && !identifier.startsWith('CRO-')) {
      const { data: clinicData, error: clinicError } = await supabase
        .from('clinicas')
        .select('id, nome, login, codigo_acesso')
        .eq('login', identifier)
        .eq('codigo_acesso', password)
        .maybeSingle();

      if (!clinicError && clinicData) {
        return {
          id: clinicData.id,
          name: clinicData.nome,
          email: identifier,
          role: 'clinic',
          clinicId: clinicData.id,
          isActive: true,
        };
      }
    }

    // 2. Tentar login como usuário (admin ou dentista)
    let userQuery = supabase
      .from('usuario')
      .select(`
        usuario_id,
        nome,
        email,
        senha,
        tipo_usuario,
        ativo,
        clinica_id,
        dentista_id,
        dentistas (
          nome,
          cro
        )
      `)
      .eq('ativo', true);

    // Determinar tipo de busca
    if (identifier.startsWith('CRO-')) {
      userQuery = userQuery.eq('tipo_usuario', 'dentist');
    } else if (identifier.includes('@')) {
      userQuery = userQuery.eq('email', identifier);
    }

    const { data: userData, error: userError } = await userQuery;

    if (!userError && userData && userData.length > 0) {
      // Para simplificar, pegar o primeiro usuário que bate
      const user = userData[0];
      
      // Verificar senha (assumindo que pode estar em texto plano para teste)
      if (user.senha === password) {
        return {
          id: user.usuario_id,
          name: user.nome,
          email: user.email,
          role: user.tipo_usuario as 'admin' | 'dentist',
          clinicId: user.clinica_id,
          dentistId: user.dentista_id,
          isActive: user.ativo,
        };
      }
    }
  } catch (error) {
    console.error('Erro na autenticação:', error);
  }

  throw new Error('Credenciais inválidas');
};

/**
 * Busca informações da clínica
 */
export const getClinicInfo = async (clinicId: string): Promise<ClinicInfo> => {
  // Para desenvolvimento - retornar dados de teste
  if (clinicId === 'test-clinic-id') {
    return {
      id: 'test-clinic-id',
      nome_fantasia: 'Clínica Odontológica Sorriso Brilhante',
      email: 'contato@sorrisobrilhante.com.br',
      telefone_contato: '(11) 3456-7890',
      telefone_julia: '(11) 99999-0000',
      cnpj: '12.345.678/0001-90',
      razao_social: 'Sorriso Brilhante Ltda',
      endereco: 'Rua das Flores, 123',
      numero: '123',
      complemento: 'Sala 101',
      bairro: 'Centro',
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01234-567',
      convenios: ['Unimed', 'Bradesco Saúde', 'SulAmérica'],
      plano: {
        id: 1,
        nome: 'Premium',
        descricao: 'Plano completo com todas as funcionalidades',
        preco_mensal: 199.90,
        preco_anual: 1999.00,
        max_dentistas: 10,
        max_agendamentos_mes: 1000,
        recursos: {
          relatorios_avancados: true,
          integracao_calendario: true,
          suporte_prioritario: true,
        },
      },
    };
  }

  // Tentar buscar dados reais do Supabase
  try {
    const { data: clinicData, error: clinicError } = await supabase
      .from('clinica')
      .select(`
        clinica_id,
        nome_fantasia,
        email,
        telefone_contato,
        telefone_julia,
        cnpj,
        razao_social,
        endereco,
        numero,
        complemento,
        bairro,
        cidade,
        estado,
        cep,
        convenios,
        planos (
          id,
          nome,
          descricao,
          preco_mensal,
          preco_anual,
          max_dentistas,
          max_agendamentos_mes,
          recursos
        )
      `)
      .eq('clinica_id', clinicId)
      .maybeSingle();

    if (!clinicError && clinicData) {
      return {
        id: clinicData.clinica_id,
        nome_fantasia: clinicData.nome_fantasia,
        email: clinicData.email,
        telefone_contato: clinicData.telefone_contato,
        telefone_julia: clinicData.telefone_julia,
        cnpj: clinicData.cnpj,
        razao_social: clinicData.razao_social,
        endereco: clinicData.endereco,
        numero: clinicData.numero,
        complemento: clinicData.complemento,
        bairro: clinicData.bairro,
        cidade: clinicData.cidade,
        estado: clinicData.estado,
        cep: clinicData.cep,
        convenios: clinicData.convenios,
        plano: clinicData.planos,
      };
    }

    // Fallback para tabela clinicas
    const { data: testClinicData, error: testError } = await supabase
      .from('clinicas')
      .select('id, nome, email, telefone')
      .eq('id', clinicId)
      .maybeSingle();

    if (!testError && testClinicData) {
      return {
        id: testClinicData.id,
        nome_fantasia: testClinicData.nome,
        email: testClinicData.email,
        telefone_contato: testClinicData.telefone || '',
        plano: {
          id: 1,
          nome: 'Básico',
          descricao: 'Plano básico para teste',
          preco_mensal: 0,
          recursos: {},
        },
      };
    }
  } catch (error) {
    console.error('Erro ao buscar clínica:', error);
  }

  throw new Error('Erro ao buscar informações da clínica');
};

/**
 * Verifica se a clínica tem acesso a uma funcionalidade baseada no plano
 */
export const hasFeatureAccess = (plano: any, feature: string): boolean => {
  if (!plano || !plano.recursos) return false;
  
  return plano.recursos[feature] === true;
};

/**
 * Criptografa senha usando bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Verifica senha criptografada
 */
export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

/**
 * Verifica se a clínica tem plano Premium ou superior
 */
export const hasPremiumAccess = (plano: any): boolean => {
  if (!plano) return false;
  
  const premiumPlans = ['Premium', 'Enterprise', 'Pro'];
  return premiumPlans.includes(plano.nome);
};