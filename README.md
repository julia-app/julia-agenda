# Júl.IA Agenda - Sistema de Agendamento Odontológico

Sistema completo de agendamento para clínicas odontológicas com assistente virtual integrada.

## 🚀 Deploy na Netlify

### Pré-requisitos
- Conta no GitHub
- Conta na Netlify
- Projeto Supabase configurado

### Passos para Deploy

1. **Criar repositório no GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/julia-agenda.git
   git push -u origin main
   ```

2. **Conectar na Netlify:**
   - Acesse [netlify.com](https://netlify.com)
   - Clique em "New site from Git"
   - Conecte seu repositório GitHub
   - Configure as variáveis de ambiente

3. **Variáveis de Ambiente na Netlify:**
   ```
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anonima
   ```

4. **Configurações de Build:**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `18`

### 🔧 Tecnologias

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Edge Functions)
- **Autenticação:** Supabase Auth
- **Deploy:** Netlify

### 📱 Funcionalidades

- ✅ Sistema de agendamentos
- ✅ Gestão de dentistas
- ✅ Painel administrativo
- ✅ Integração com Júl.IA (WhatsApp)
- ✅ Calendário interativo
- ✅ Relatórios (Premium)
- ✅ Multi-clínica com isolamento

### 🔐 Segurança

- Row Level Security (RLS) configurado
- Autenticação por email/CRO
- Isolamento entre clínicas
- Validações de horário e conflitos

### 📞 Suporte

Para suporte técnico ou dúvidas sobre integração, consulte a documentação da API em `/docs/`.