/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Company, ComplaintCase, CaseStatus, CaseSeverity } from './types';
import { initialCompanies, sampleCases } from './data/initialData';

import Layout from './components/Layout';
import Splash from './components/Splash';
import FormRegistro from './components/FormRegistro';
import ProtocoloView from './components/ProtocoloView';
import ConsultaView from './components/ConsultaView';
import PainelAdmin from './components/PainelAdmin';
import CasoDetail from './components/CasoDetail';
import Relatorios from './components/Relatorios';
import Empresas from './components/Empresas';

import { 
  isFirebaseEnabled, 
  saveComplaintToCloud, 
  saveCompanyToCloud, 
  fetchComplaintsFromCloud, 
  fetchCompaniesFromCloud 
} from './lib/firebase';

const LOCAL_STORAGE_KEY = 'canal-psicossocial-db-v4';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('registro');
  
  const [companies, setCompanies] = useState<Company[]>([]);
  const [cases, setCases] = useState<ComplaintCase[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState('');
  const [activeCaseProtocol, setActiveCaseProtocol] = useState('');
  const [lastProtocolIndex, setLastProtocolIndex] = useState(0);

  // Parse initial DB from local storage or mock data on load
  useEffect(() => {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    
    // Check if splash was already dismissed
    const splashDismissed = localStorage.getItem('canal-splash-v4') === '1';
    if (splashDismissed) {
      setShowSplash(false);
    }

    let parsedCompanies = initialCompanies;
    let parsedCases = sampleCases;
    let parsedLastIndex = 3; // Initial mock records count
    let resolvedActiveCompanyId = 'demo';

    if (raw) {
      try {
        const db = JSON.parse(raw);
        if (db.companies && db.companies.length > 0) {
          parsedCompanies = db.companies;
        }
        if (db.cases) {
          parsedCases = db.cases;
        }
        if (db.last !== undefined) {
          parsedLastIndex = db.last;
        }
        if (db.activeCompany) {
          resolvedActiveCompanyId = db.activeCompany;
        }
      } catch (err) {
        console.error('Error loading database from localStorage', err);
      }
    }

    // Check for query slug "empresa" in URL
    const searchParams = new URLSearchParams(window.location.search);
    const empresaSlug = searchParams.get('empresa');
    if (empresaSlug) {
      const matchedCompany = parsedCompanies.find(
        c => c.slug.toLowerCase() === empresaSlug.trim().toLowerCase()
      );
      if (matchedCompany) {
        resolvedActiveCompanyId = matchedCompany.id;
      }
    }

    setCompanies(parsedCompanies);
    setCases(parsedCases);
    setActiveCompanyId(resolvedActiveCompanyId);
    setLastProtocolIndex(parsedLastIndex);

    // Se o Firebase estiver ativo, sincroniza os dados da nuvem em segundo plano
    if (isFirebaseEnabled) {
      Promise.all([fetchCompaniesFromCloud(), fetchComplaintsFromCloud()])
        .then(([cloudCompanies, cloudCases]) => {
          let updatedCompanies = [...parsedCompanies];
          if (cloudCompanies && cloudCompanies.length > 0) {
            cloudCompanies.forEach((cc) => {
              const idx = updatedCompanies.findIndex(item => item.id === cc.id);
              if (idx !== -1) {
                updatedCompanies[idx] = cc;
              } else {
                updatedCompanies.push(cc);
              }
            });
          }

          let updatedCases = [...parsedCases];
          if (cloudCases && cloudCases.length > 0) {
            cloudCases.forEach((cc) => {
              const idx = updatedCases.findIndex(item => item.protocol === cc.protocol);
              if (idx !== -1) {
                updatedCases[idx] = cc;
              } else {
                updatedCases.push(cc);
              }
            });
          }

          // Ordena os casos por protocolo de forma decrescente
          updatedCases.sort((a, b) => b.protocol.localeCompare(a.protocol));

          // Encontra o maior índice de protocolo sequencial para novos registros
          let maxIndex = parsedLastIndex;
          updatedCases.forEach((c) => {
            const parts = c.protocol.split('-');
            if (parts.length >= 3) {
              const num = parseInt(parts[2], 10);
              if (!isNaN(num) && num > maxIndex) {
                maxIndex = num;
              }
            }
          });

          setCompanies(updatedCompanies);
          setCases(updatedCases);
          setLastProtocolIndex(maxIndex);

          // Sincroniza localmente
          const data = {
            companies: updatedCompanies,
            cases: updatedCases,
            last: maxIndex,
            activeCompany: resolvedActiveCompanyId
          };
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
        })
        .catch((err) => {
          console.error("Erro na sincronização automática do Firebase no carregamento:", err);
        });
    }
  }, []);

  // Save database snapshot to localStorage on change
  const syncLocalStorage = (
    nextCompanies: Company[], 
    nextCases: ComplaintCase[], 
    nextLastIndex: number, 
    nextActiveComp: string
  ) => {
    const data = {
      companies: nextCompanies,
      cases: nextCases,
      last: nextLastIndex,
      activeCompany: nextActiveComp
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  };

  const handleEnterApp = () => {
    setShowSplash(false);
    localStorage.setItem('canal-splash-v4', '1');
  };

  const nameForCurrentActiveCompany = companies.find(c => c.id === activeCompanyId)?.name || 'Demo';

  const handleActiveCompanyChange = (id: string) => {
    setActiveCompanyId(id);
    syncLocalStorage(companies, cases, lastProtocolIndex, id);
  };

  const generateProtocol = (lastInd: number, companyId: string) => {
    const nextIdx = lastInd + 1;
    setLastProtocolIndex(nextIdx);
    const year = new Date().getFullYear();
    
    // Find active company to generate custom prefix (e.g. AMOR SAUDE -> AMORSAUD)
    const activeComp = companies.find(c => c.id === companyId);
    let prefix = '';
    if (activeComp) {
      const cleanName = activeComp.name
        .normalize('NFD') // remove accents
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/[^A-Z]/g, ''); // letters only
      
      if (cleanName.length > 0) {
        prefix = cleanName.substring(0, 8);
      }
    }
    
    if (!prefix) {
      prefix = 'PROTO';
    }
    
    return `${prefix}-${year}-${String(nextIdx).padStart(6, '0')}`;
  };

  const handleAddComplaint = (complaintData: Partial<ComplaintCase>) => {
    const p = generateProtocol(lastProtocolIndex, activeCompanyId);
    const now = new Date();
    
    const newComplaint: ComplaintCase = {
      protocol: p,
      companyId: activeCompanyId,
      anonymous: complaintData.anonymous || 'Sim',
      name: complaintData.name || 'Preservado',
      sector: complaintData.sector || 'Não informado',
      date: complaintData.date || now.toISOString().slice(0, 10),
      registeredAt: now.toLocaleString('pt-BR'),
      type: complaintData.type || 'Outro',
      description: complaintData.description || '',
      attachments: complaintData.attachments || [],
      severity: 'media' as CaseSeverity,
      status: 'analise' as CaseStatus,
      opinion: 'Aguardando triagem psicossocial técnica.',
      returnMsg: 'O seu relato foi arquivado de forma protetiva. Estamos realizando a triagem inicial para definir encaminhamentos.',
      communication: '',
      communications: [],
      history: [
        { date: now.toLocaleString('pt-BR'), text: 'Relato recebido pelo canal. Protocolo gerado.' }
      ]
    };

    const nextCases = [newComplaint, ...cases];
    setCases(nextCases);
    setActiveCaseProtocol(p);
    setCurrentScreen('protocolo');
    syncLocalStorage(companies, nextCases, lastProtocolIndex + 1, activeCompanyId);

    if (isFirebaseEnabled) {
      saveComplaintToCloud(newComplaint);
    }
  };

  const handleSaveCaseEvaluation = (p: string, updatedFields: Partial<ComplaintCase>) => {
    const now = new Date();
    const nextCases = cases.map(c => {
      if (c.protocol === p) {
        // Log status change inside timeline if status changed
        const historyUpdates = [...c.history];
        if (c.status !== updatedFields.status) {
          historyUpdates.push({
            date: now.toLocaleString('pt-BR'),
            text: `Status do caso alterado para: ${statusLabelMap[updatedFields.status || 'analise']}`
          });
        }
        if (c.severity !== updatedFields.severity) {
          historyUpdates.push({
            date: now.toLocaleString('pt-BR'),
            text: `Classificação de gravidade técnica alterada para: ${cap(updatedFields.severity || 'media')}`
          });
        }
        return {
          ...c,
          ...updatedFields,
          history: historyUpdates
        };
      }
      return c;
    });
    setCases(nextCases);
    syncLocalStorage(companies, nextCases, lastProtocolIndex, activeCompanyId);

    const updated = nextCases.find(c => c.protocol === p);
    if (updated && isFirebaseEnabled) {
      saveComplaintToCloud(updated);
    }
  };

  const handleRegisterCommunicationLog = (p: string, updatedFields: Partial<ComplaintCase>) => {
    const now = new Date();
    const activeComp = companies.find(comp => comp.id === activeCompanyId) || companies[0];
    
    const nextCases = cases.map(c => {
      if (c.protocol === p) {
        const commLog = [
          {
            sentAt: now.toLocaleString('pt-BR'),
            recipient: `${activeComp.contact} <${activeComp.email}>`,
            content: updatedFields.communication || ''
          },
          ...(c.communications || [])
        ];

        const historyUpdates = [
          ...c.history,
          {
            date: now.toLocaleString('pt-BR'),
            text: `Comunicação formal emitida eletivamente para a organização em nome do responsável de DHO.`
          }
        ];

        return {
          ...c,
          ...updatedFields,
          communications: commLog,
          history: historyUpdates
        };
      }
      return c;
    });
    setCases(nextCases);
    syncLocalStorage(companies, nextCases, lastProtocolIndex, activeCompanyId);

    const updated = nextCases.find(c => c.protocol === p);
    if (updated && isFirebaseEnabled) {
      saveComplaintToCloud(updated);
    }
  };

  const handleRegisterCompanyResponse = (p: string, response: string) => {
    const now = new Date();
    const nextCases = cases.map(c => {
      if (c.protocol === p) {
        const historyUpdates = [
          ...c.history,
          {
            date: now.toLocaleString('pt-BR'),
            text: `Resposta corporativa registrada: "${response.slice(0, 80)}${response.length > 80 ? '...' : ''}"`
          }
        ];
        return {
          ...c,
          history: historyUpdates
        };
      }
      return c;
    });
    setCases(nextCases);
    syncLocalStorage(companies, nextCases, lastProtocolIndex, activeCompanyId);

    const updated = nextCases.find(c => c.protocol === p);
    if (updated && isFirebaseEnabled) {
      saveComplaintToCloud(updated);
    }
  };

  const handlePostChatMessage = (protocol: string, sender: 'colaborador' | 'ouvidor', text: string) => {
    const now = new Date();
    const nextCases = cases.map(c => {
      if (c.protocol === protocol) {
        const chat = c.anonymousChat ? [...c.anonymousChat] : [];
        chat.push({
          sender,
          date: now.toLocaleString('pt-BR'),
          text
        });
        const historyUpdates = [...c.history];
        historyUpdates.push({
          date: now.toLocaleString('pt-BR'),
          text: `Nova mensagem de diálogo adicionada pelo ${sender === 'colaborador' ? 'Colaborador (Anônimo)' : 'Reginaldo Vêntola (Psicanalista)'}.`
        });
        return {
          ...c,
          anonymousChat: chat,
          history: historyUpdates
        };
      }
      return c;
    });
    setCases(nextCases);
    syncLocalStorage(companies, nextCases, lastProtocolIndex, activeCompanyId);

    const updated = nextCases.find(c => c.protocol === protocol);
    if (updated && isFirebaseEnabled) {
      saveComplaintToCloud(updated);
    }
  };

  const handleAddCompany = (newCompany: Company) => {
    const nextCompanies = [...companies, newCompany];
    setCompanies(nextCompanies);
    setActiveCompanyId(newCompany.id);
    syncLocalStorage(nextCompanies, cases, lastProtocolIndex, newCompany.id);

    if (isFirebaseEnabled) {
      saveCompanyToCloud(newCompany);
    }
  };

  const handleLoadSamples = () => {
    // Merge sample cases and generate custom protocols for safety
    let nextInd = lastProtocolIndex;
    const addedCases = sampleCases.map(c => {
      nextInd += 1;
      const year = new Date().getFullYear();
      const p = `#${year}-${String(nextInd).padStart(6, '0')}`;
      return {
        ...c,
        protocol: p
      };
    });

    const nextCases = [...addedCases, ...cases];
    setCases(nextCases);
    setLastProtocolIndex(nextInd);
    syncLocalStorage(companies, nextCases, nextInd, activeCompanyId);
    alert('Exemplos de demonstração carregados com sucesso.');
  };

  const statusLabelMap: Record<CaseStatus, string> = {
    analise: 'Em análise',
    investigacao: 'Em investigação',
    tratativa: 'Em tratativa',
    resolvido: 'Resolvido',
    arquivado: 'Arquivado'
  };

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  if (showSplash) {
    return <Splash onEnter={handleEnterApp} />;
  }

  const activeSelectedCaseObj = cases.find(c => c.protocol === activeCaseProtocol) || null;

  return (
    <Layout
      currentScreen={currentScreen}
      onScreenChange={(screen) => {
        setCurrentScreen(screen);
        // Clear active protocol if they navigated away
        if (screen !== 'caso' && screen !== 'protocolo') {
          setActiveCaseProtocol('');
        }
      }}
      activeCompanyName={nameForCurrentActiveCompany}
      hasActiveCase={!!activeCaseProtocol}
    >
      {currentScreen === 'registro' && (
        <FormRegistro 
          companies={companies}
          activeCompanyId={activeCompanyId}
          onActiveCompanyChange={handleActiveCompanyChange}
          onSubmitComplaint={handleAddComplaint}
        />
      )}

      {currentScreen === 'protocolo' && (
        <ProtocoloView 
          protocol={activeCaseProtocol}
          onScreenChange={setCurrentScreen}
        />
      )}

      {currentScreen === 'consulta' && (
        <ConsultaView 
          cases={cases}
          initialSearch={activeCaseProtocol}
          onPostChatMessage={handlePostChatMessage}
        />
      )}

      {currentScreen === 'painel' && (
        <PainelAdmin 
          cases={cases}
          companies={companies}
          onCaseSelect={(p) => {
            setActiveCaseProtocol(p);
            setCurrentScreen('caso');
          }}
          onLoadSamples={handleLoadSamples}
        />
      )}

      {currentScreen === 'caso' && activeSelectedCaseObj && (
        <CasoDetail 
          complaint={activeSelectedCaseObj}
          companies={companies}
          onSaveCase={handleSaveCaseEvaluation}
          onRegisterCommunication={handleRegisterCommunicationLog}
          onRegisterCompanyResponse={handleRegisterCompanyResponse}
          onPostChatMessage={handlePostChatMessage}
        />
      )}

      {currentScreen === 'relatorio' && (
        <Relatorios 
          companies={companies}
          cases={cases}
          selectedCompanyId={activeCompanyId}
          onCompanyChange={handleActiveCompanyChange}
        />
      )}

      {currentScreen === 'empresas' && (
        <Empresas 
          companies={companies}
          activeCompanyId={activeCompanyId}
          onActiveCompanyChange={handleActiveCompanyChange}
          onAddCompany={handleAddCompany}
        />
      )}
    </Layout>
  );
}
