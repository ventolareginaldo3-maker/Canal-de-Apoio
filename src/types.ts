/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Company {
  id: string;
  name: string;
  cnpj: string;
  contact: string;
  email: string;
  slug: string;
  description?: string; // Descrição legal do contrato ou empresa
}

export interface CommunicationLog {
  sentAt: string;
  recipient: string;
  content: string;
}

export interface CaseHistoryItem {
  date: string;
  text: string;
}

export type CaseSeverity = 'baixa' | 'media' | 'alta' | 'critica';
export type CaseStatus = 'analise' | 'investigacao' | 'tratativa' | 'resolvido' | 'arquivado';

export interface ChatMessage {
  sender: 'colaborador' | 'ouvidor';
  date: string;
  text: string;
}

export interface ComplaintCase {
  protocol: string;
  companyId: string;
  anonymous: 'Sim' | 'Não';
  name: string;
  sector: string;
  date: string;
  registeredAt: string;
  type: string;
  description: string;
  attachments: string[];
  severity: CaseSeverity;
  status: CaseStatus;
  opinion: string;
  returnMsg: string;
  communication: string;
  communications: CommunicationLog[];
  history: CaseHistoryItem[];
  anonymousChat?: ChatMessage[]; // Chat anônimo de duas vias seguro por protocolo
}
