/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Company, ComplaintCase } from '../types';

export const initialCompanies: Company[] = [
  {
    id: 'demo',
    name: 'Empresa Demo Ltda',
    slug: 'empresa-demo',
    cnpj: '12.345.678/0001-90',
    contact: 'Ana Maria (Gerente de DHO)',
    email: 'rh@empresademo.com.br',
    description: 'Empresa do setor de varejo e logística. Canal integrado para monitoramento de riscos ocupacionais, prevenção de assédio moral e acolhimento clínico preventivo em conformidade com as diretrizes de saúde do trabalho.'
  },
  {
    id: 'ventola-consultoria',
    name: 'Reginaldo Vêntola Terapias Integrativas LTDA',
    slug: 'ventola-consultoria',
    cnpj: '63.372.470/0001-04',
    contact: 'Reginaldo Vêntola',
    email: 'terapvent46@gmail.com',
    description: 'Acolhimento clínico, psicogenético e mediação técnica de riscos psicossociais organizacionais e disputas interpessoais.'
  },
];

export const sampleCases: ComplaintCase[] = [
  {
    protocol: '#2026-000001',
    companyId: 'demo',
    anonymous: 'Sim',
    name: 'Preservado',
    sector: 'Operações e Logística',
    date: '2026-05-10',
    registeredAt: '10/05/2026 14:23:45',
    type: 'Assédio moral',
    description: 'Tenho sofrido cobranças excessivas com uso de palavras ofensivas e humilhação na presença de outros colegas pelo gestor imediato. Sinto-me constantemente doente e com fobia antes de ir trabalhar.',
    attachments: ['laudo_medico.pdf'],
    severity: 'alta',
    status: 'investigacao',
    opinion: 'Acolhimento realizado por Reginaldo Vêntola. Identificado alto fator de sofrimento psicossocial. Recomendada notificação reservada ao gestor de RH para apuração interna imediata e mitigação de retaliações.',
    returnMsg: 'O seu relato foi acolhido pelo responsável técnico do canal. Já realizamos a triagem e estamos em contato seguro com o setor responsável pela averiguação interna da empresa, de forma confidencial e protegendo sua identidade.',
    communication: `Assunto: Comunicação de Ocorrência Psicossocial — Protocolo #2026-000001

Prezados(as),

Por meio deste Canal Psicossocial Corporativo, comunicamos o registro de uma ocorrência relacionada a "Assédio moral" no ambiente de trabalho da empresa abaixo identificada.

Empresa: Empresa Demo Ltda
CNPJ: 12.345.678/0001-90
Protocolo: #2026-000001
Data de recebimento: 2026-05-10
Setor informado: Operações e Logística
Classificação preliminar de gravidade: Alta
Status atual: Em investigação

Com base na triagem psicossocial inicial, recomendamos: Apuração prioritária, preservação da confidencialidade e prevenção de retaliação e retorno formal em prazo reduzido.

Este comunicado não constitui juízo conclusivo sobre os fatos relatados. Trata-se de comunicação técnica preliminar nos termos da NR-01.

Solicitamos retorno formal em até 3 dia(s) útil(is).

Atenciosamente,
Canal Psicossocial Corporativo
Psicanalista Reginaldo Vêntola — SPMR 0152021/SP`,
    communications: [
      {
        sentAt: '12/05/2026 09:30:00',
        recipient: 'Ana Maria (Gerente de DHO) <rh@empresademo.com.br>',
        content: 'Conteúdo do e-mail inicial enviado para empresa.',
      },
    ],
    history: [
      { date: '10/05/2026 14:23:45', text: 'Relato recebido pelo canal. Protocolo gerado.' },
      { date: '11/05/2026 11:15:22', text: 'Triagem psicossocial realizada. Gravidade definida como Alta.' },
      { date: '12/05/2026 09:30:00', text: 'Notificação formal enviada para Gerente de DHO por e-mail.' },
    ],
    anonymousChat: [
      {
        sender: 'colaborador',
        date: '10/05/2026 14:30:00',
        text: 'Olá dr. Reginaldo, enviei o laudo pois estou muito assustado com as retaliações se alguém souber.'
      },
      {
        sender: 'ouvidor',
        date: '11/05/2026 11:18:00',
        text: 'Acolho sua preocupação. O canal é 100% anônimo e as comunicações com a empresa não revelam detalhes identificáveis. Mantenha os registros de datas e mensagens recebidas.'
      }
    ]
  },
  {
    protocol: '#2026-000002',
    companyId: 'demo',
    anonymous: 'Sim',
    name: 'Preservado',
    sector: 'Comercial e Vendas',
    date: '2026-05-15',
    registeredAt: '15/05/2026 08:12:11',
    type: 'Sobrecarga e adoecimento por trabalho',
    description: 'A equipe inteira está trabalhando 12 horas por dia devido às metas inalcançáveis introduzidas no mês passado. Três pessoas do setor já se afastaram por Burnout. Estou tendo crises de ansiedade diárias na hora de bater o ponto.',
    attachments: [],
    severity: 'media',
    status: 'tratativa',
    opinion: 'Orientamos o RH a reavaliar a ergonomia cognitiva e as metas da equipe comercial. Foi recomendada a roda de conversa de saúde mental e o remanejamento temporário de carga horária para prevenir novos afastamentos.',
    returnMsg: 'O responsável técnico sugeriu medidas coletivas de reestruturação de rotinas ao setor Comercial para garantir a saúde psicológica dos envolvidos. Novas atualizações serão publicadas aqui.',
    communication: '',
    communications: [],
    history: [
      { date: '15/05/2026 08:12:11', text: 'Relato recebido pelo canal. Protocolo gerado.' },
      { date: '18/05/2026 16:40:00', text: 'Enviadas sugestões gerais de intervenção coletiva no setor de vendas ao DHO.' },
    ],
  },
  {
    protocol: '#2026-000003',
    companyId: 'ventola-consultoria',
    anonymous: 'Não',
    name: 'Mariana de Souza',
    sector: 'Administrativo',
    date: '2026-05-20',
    registeredAt: '20/05/2026 17:05:00',
    type: 'Conflito interpessoal grave',
    description: 'Ocorreu um desentendimento de verbal agressivo entre mim e outro colaborador durante a reunião de planejamento da última terça-feira. Sinto-me insegura quanto a frequentar o mesmo ambiente.',
    attachments: [],
    severity: 'baixa',
    status: 'resolvido',
    opinion: 'Intervenção de mediação de conflito realizada. Ambas as partes foram ouvidas individualmente e acordaram um pacto de respeito mútuo. Caso resolvido sem necessidade de escalonamento.',
    returnMsg: 'O conflito foi mediado pela ouvidoria interna e resolvido com compromisso mútuo de respeito e colaboração das partes. Agradecemos por utilizar o canal.',
    communication: '',
    communications: [],
    history: [
      { date: '20/05/2026 17:05:00', text: 'Relato recebido pelo canal. Protocolo gerado.' },
      { date: '22/05/2026 14:00:00', text: 'Mediação concluída e caso encerrado de comum acordo.' },
    ],
  },
];
