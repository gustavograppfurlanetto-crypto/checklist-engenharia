'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Plus,
  Search,
} from 'lucide-react';

type TipoProjeto = 'CELESC' | 'COOP';

type Projeto = {
  id: string;
  cliente: string;
  cidade: string;
  vendedor: string;
  tipoProjeto: TipoProjeto;
  etapaAtual: string;
  dataFechamento: string;
  dataEnvioProjeto: string;
  dataInstalacao: string;
  dataVistoriaSolicitada: string;
  observacaoGeral: string;
  precisaCorrecao: boolean;
  motivoCorrecao: string;
  reprovado: boolean;
  motivoReprovacao: string;
  pendenciaTitularidade: boolean;
  pendenciaPadrao: boolean;
  historico: { data: string; texto: string }[];
};

const COOP_STAGES = [
  'Novo projeto',
  'Elaboração de documentos',
  'Projeto postado',
  'Aguardando Execução',
  'Vistoria solicitada',
  'Medidor trocado',
];

const CELESC_STAGES = [
  'Novo projeto',
  'Pendências',
  'Solicitação de protocolo',
  'Homologação',
  'Projeto postado',
  'Aguardando Execução',
  'Vistoria solicitada',
  'Medidor trocado',
];

const stageConfig: Record<TipoProjeto, string[]> = {
  COOP: COOP_STAGES,
  CELESC: CELESC_STAGES,
};

const initialProjects: Projeto[] = [
  {
    id: 'PRJ-001',
    cliente: 'João Martins',
    cidade: 'Joinville/SC',
    vendedor: 'Carlos',
    tipoProjeto: 'CELESC',
    etapaAtual: 'Homologação',
    dataFechamento: '2026-04-10',
    dataEnvioProjeto: '',
    dataInstalacao: '',
    dataVistoriaSolicitada: '',
    observacaoGeral: 'Aguardando seguir fluxo de homologação.',
    precisaCorrecao: false,
    motivoCorrecao: '',
    reprovado: false,
    motivoReprovacao: '',
    pendenciaTitularidade: true,
    pendenciaPadrao: false,
    historico: [
      { data: '2026-04-10', texto: 'Projeto cadastrado.' },
      { data: '2026-04-16', texto: 'Projeto movido para Homologação.' },
    ],
  },
  {
    id: 'PRJ-002',
    cliente: 'Mercado Ideal',
    cidade: 'Araquari/SC',
    vendedor: 'Fernanda',
    tipoProjeto: 'COOP',
    etapaAtual: 'Projeto postado',
    dataFechamento: '2026-04-08',
    dataEnvioProjeto: '2026-04-15',
    dataInstalacao: '',
    dataVistoriaSolicitada: '',
    observacaoGeral: 'Cooperativa pediu retorno por e-mail.',
    precisaCorrecao: true,
    motivoCorrecao: 'Ajustar documento complementar.',
    reprovado: false,
    motivoReprovacao: '',
    pendenciaTitularidade: false,
    pendenciaPadrao: false,
    historico: [
      { data: '2026-04-08', texto: 'Projeto cadastrado.' },
      { data: '2026-04-15', texto: 'Projeto enviado para a cooperativa.' },
      { data: '2026-04-18', texto: 'Solicitada correção documental.' },
    ],
  },
  {
    id: 'PRJ-003',
    cliente: 'Sítio Bela Vista',
    cidade: 'Jaraguá do Sul/SC',
    vendedor: 'Lucas',
    tipoProjeto: 'COOP',
    etapaAtual: 'Aguardando Execução',
    dataFechamento: '2026-04-05',
    dataEnvioProjeto: '2026-04-11',
    dataInstalacao: '',
    dataVistoriaSolicitada: '',
    observacaoGeral: 'Liberado para execução.',
    precisaCorrecao: false,
    motivoCorrecao: '',
    reprovado: false,
    motivoReprovacao: '',
    pendenciaTitularidade: false,
    pendenciaPadrao: false,
    historico: [
      { data: '2026-04-05', texto: 'Projeto cadastrado.' },
      { data: '2026-04-11', texto: 'Projeto postado com sucesso.' },
      { data: '2026-04-17', texto: 'Projeto liberado para execução.' },
    ],
  },
  {
    id: 'PRJ-004',
    cliente: 'Ricardo Fenske',
    cidade: 'Itajaí/SC',
    vendedor: 'Carlos',
    tipoProjeto: 'CELESC',
    etapaAtual: 'Vistoria solicitada',
    dataFechamento: '2026-04-02',
    dataEnvioProjeto: '2026-04-09',
    dataInstalacao: '2026-04-18',
    dataVistoriaSolicitada: '2026-04-19',
    observacaoGeral: 'Aguardando troca de medidor.',
    precisaCorrecao: false,
    motivoCorrecao: '',
    reprovado: false,
    motivoReprovacao: '',
    pendenciaTitularidade: false,
    pendenciaPadrao: false,
    historico: [
      { data: '2026-04-02', texto: 'Projeto cadastrado.' },
      { data: '2026-04-09', texto: 'Projeto postado.' },
      { data: '2026-04-18', texto: 'Instalação registrada.' },
      { data: '2026-04-19', texto: 'Vistoria solicitada.' },
    ],
  },
];

const emptyNewProject = {
  cliente: '',
  cidade: '',
  vendedor: '',
  tipoProjeto: 'CELESC' as TipoProjeto,
  dataFechamento: '',
  observacaoGeral: '',
};

const emptyAdvance = {
  dataEnvioProjeto: '',
  dataInstalacao: '',
  dataVistoriaSolicitada: '',
};

function badgeLabel(project: Projeto) {
  if (project.reprovado) return 'Reprovado';
  if (project.precisaCorrecao) return 'Precisa correção';
  return project.etapaAtual;
}

function badgeClass(project: Projeto) {
  if (project.reprovado) return 'badge badge-red';
  if (project.precisaCorrecao) return 'badge badge-yellow';
  if (project.etapaAtual === 'Medidor trocado') return 'badge badge-green';
  return 'badge badge-blue';
}

function getNextStage(project: Projeto) {
  const flow = stageConfig[project.tipoProjeto];
  const currentIndex = flow.indexOf(project.etapaAtual);
  if (currentIndex === -1 || currentIndex === flow.length - 1) return null;
  return flow[currentIndex + 1];
}

function MetricCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="metric-card">
      <div>
        <p className="metric-title">{title}</p>
        <p className="metric-value">{value}</p>
      </div>
      {icon}
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="info-box">
      <span className="info-label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function Home() {
  const [projects, setProjects] = useState<Projeto[]>(initialProjects);
  const [selectedId, setSelectedId] = useState(initialProjects[0].id);
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<'TODOS' | TipoProjeto>('TODOS');
  const [filterEtapa, setFilterEtapa] = useState('TODAS');
  const [tab, setTab] = useState<'lista' | 'kanban'>('lista');
  const [newProject, setNewProject] = useState(emptyNewProject);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [advanceData, setAdvanceData] = useState(emptyAdvance);
  const [advanceError, setAdvanceError] = useState('');
  const [blockMessage, setBlockMessage] = useState('');

  const selected = projects.find((p) => p.id === selectedId) ?? projects[0];

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const text = [p.id, p.cliente, p.cidade, p.vendedor, p.tipoProjeto, p.etapaAtual].join(' ').toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesTipo = filterTipo === 'TODOS' ? true : p.tipoProjeto === filterTipo;
      const matchesEtapa = filterEtapa === 'TODAS' ? true : p.etapaAtual === filterEtapa;
      return matchesSearch && matchesTipo && matchesEtapa;
    });
  }, [projects, search, filterTipo, filterEtapa]);

  const metrics = useMemo(
    () => ({
      total: projects.length,
      celesc: projects.filter((p) => p.tipoProjeto === 'CELESC').length,
      coop: projects.filter((p) => p.tipoProjeto === 'COOP').length,
      correcao: projects.filter((p) => p.precisaCorrecao).length,
      reprovados: projects.filter((p) => p.reprovado).length,
      medidor: projects.filter((p) => p.etapaAtual === 'Medidor trocado').length,
    }),
    [projects],
  );

  const visibleStages =
    filterTipo === 'COOP'
      ? COOP_STAGES
      : filterTipo === 'CELESC'
        ? CELESC_STAGES
        : [...new Set([...CELESC_STAGES, ...COOP_STAGES])];

  function createProject() {
    if (!newProject.cliente || !newProject.cidade || !newProject.vendedor || !newProject.dataFechamento) return;

    const id = `PRJ-${String(projects.length + 1).padStart(3, '0')}`;
    const project: Projeto = {
      id,
      cliente: newProject.cliente,
      cidade: newProject.cidade,
      vendedor: newProject.vendedor,
      tipoProjeto: newProject.tipoProjeto,
      etapaAtual: 'Novo projeto',
      dataFechamento: newProject.dataFechamento,
      dataEnvioProjeto: '',
      dataInstalacao: '',
      dataVistoriaSolicitada: '',
      observacaoGeral: newProject.observacaoGeral,
      precisaCorrecao: false,
      motivoCorrecao: '',
      reprovado: false,
      motivoReprovacao: '',
      pendenciaTitularidade: false,
      pendenciaPadrao: false,
      historico: [{ data: newProject.dataFechamento, texto: 'Projeto cadastrado com data de fechamento.' }],
    };

    setProjects([project, ...projects]);
    setSelectedId(project.id);
    setNewProject(emptyNewProject);
    setShowNewModal(false);
  }

  function applyAdvance(nextStage: string, data: Partial<typeof emptyAdvance>) {
    if (!selected) return;
    const today = '2026-04-21';
    const updated = projects.map((p) => {
      if (p.id !== selected.id) return p;
      const historyEntries = [
        ...(data.dataEnvioProjeto ? [{ data: data.dataEnvioProjeto, texto: 'Data de envio do projeto registrada.' }] : []),
        ...(data.dataInstalacao ? [{ data: data.dataInstalacao, texto: 'Data da instalação registrada.' }] : []),
        ...(data.dataVistoriaSolicitada
          ? [{ data: data.dataVistoriaSolicitada, texto: 'Data da vistoria solicitada registrada.' }]
          : []),
        { data: data.dataEnvioProjeto || data.dataVistoriaSolicitada || today, texto: `Etapa alterada para ${nextStage}.` },
      ];

      return {
        ...p,
        etapaAtual: nextStage,
        dataEnvioProjeto: data.dataEnvioProjeto ?? p.dataEnvioProjeto,
        dataInstalacao: data.dataInstalacao ?? p.dataInstalacao,
        dataVistoriaSolicitada: data.dataVistoriaSolicitada ?? p.dataVistoriaSolicitada,
        historico: [...historyEntries, ...p.historico],
      };
    });

    setProjects(updated);
    setShowAdvanceModal(false);
    setAdvanceData(emptyAdvance);
    setAdvanceError('');
    setBlockMessage('');
  }

  function tryAdvanceStage() {
    if (!selected) return;
    const nextStage = getNextStage(selected);
    if (!nextStage) return;

    if (selected.tipoProjeto === 'CELESC' && selected.etapaAtual === 'Homologação' && selected.pendenciaTitularidade) {
      setBlockMessage('Não é possível sair de Homologação enquanto a titularidade estiver pendente.');
      return;
    }

    if (selected.tipoProjeto === 'CELESC' && nextStage === 'Vistoria solicitada' && selected.pendenciaPadrao) {
      setBlockMessage('Não é possível avançar para Vistoria solicitada enquanto o padrão estiver pendente.');
      return;
    }

    setBlockMessage('');

    if (nextStage === 'Projeto postado' || nextStage === 'Vistoria solicitada') {
      setAdvanceData({
        dataEnvioProjeto: nextStage === 'Projeto postado' ? selected.dataEnvioProjeto : '',
        dataInstalacao: nextStage === 'Vistoria solicitada' ? selected.dataInstalacao : '',
        dataVistoriaSolicitada: nextStage === 'Vistoria solicitada' ? selected.dataVistoriaSolicitada : '',
      });
      setShowAdvanceModal(true);
      return;
    }

    applyAdvance(nextStage, {});
  }

  function confirmAdvance() {
    if (!selected) return;
    const nextStage = getNextStage(selected);
    if (!nextStage) return;

    if (nextStage === 'Projeto postado') {
      if (!advanceData.dataEnvioProjeto) {
        setAdvanceError('Informe a data do envio do projeto para continuar.');
        return;
      }
      applyAdvance(nextStage, { dataEnvioProjeto: advanceData.dataEnvioProjeto });
      return;
    }

    if (nextStage === 'Vistoria solicitada') {
      if (!advanceData.dataInstalacao || !advanceData.dataVistoriaSolicitada) {
        setAdvanceError('Informe a data da instalação e a data da solicitação da vistoria.');
        return;
      }
      applyAdvance(nextStage, {
        dataInstalacao: advanceData.dataInstalacao,
        dataVistoriaSolicitada: advanceData.dataVistoriaSolicitada,
      });
    }
  }

  function updateSelectedField<K extends keyof Projeto>(field: K, value: Projeto[K]) {
    if (!selected) return;
    setProjects((prev) => prev.map((p) => (p.id === selected.id ? { ...p, [field]: value } : p)));
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <h1>CHECKLIST ENGENHARIA</h1>
          <p>Fluxo simples para projetos CELESC e COOP com datas obrigatórias e bloqueios operacionais.</p>
        </div>
        <button className="button primary" onClick={() => setShowNewModal(true)}>
          <Plus size={16} /> Novo projeto
        </button>
      </header>

      <section className="metrics-grid">
        <MetricCard title="Projetos" value={metrics.total} icon={<CalendarDays className="metric-icon" />} />
        <MetricCard title="CELESC" value={metrics.celesc} icon={<CheckCircle2 className="metric-icon" />} />
        <MetricCard title="COOP" value={metrics.coop} icon={<CheckCircle2 className="metric-icon" />} />
        <MetricCard title="Correções" value={metrics.correcao} icon={<AlertTriangle className="metric-icon" />} />
        <MetricCard title="Reprovados" value={metrics.reprovados} icon={<AlertTriangle className="metric-icon" />} />
        <MetricCard title="Medidor trocado" value={metrics.medidor} icon={<Clock3 className="metric-icon" />} />
      </section>

      <section className="tabs-row">
        <div className="tabs">
          <button className={tab === 'lista' ? 'tab active' : 'tab'} onClick={() => setTab('lista')}>Lista</button>
          <button className={tab === 'kanban' ? 'tab active' : 'tab'} onClick={() => setTab('kanban')}>Kanban</button>
        </div>
      </section>

      {tab === 'lista' ? (
        <section className="content-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Projetos</h2>
                <p>Filtros simples, etapa atual e tipo do projeto.</p>
              </div>
              <div className="filters">
                <div className="search-box">
                  <Search size={16} className="search-icon" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar cliente, cidade ou ID"
                  />
                </div>
                <div className="select-wrap">
                  <Filter size={16} />
                  <select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value as 'TODOS' | TipoProjeto)}>
                    <option value="TODOS">Todos</option>
                    <option value="CELESC">CELESC</option>
                    <option value="COOP">COOP</option>
                  </select>
                </div>
                <select value={filterEtapa} onChange={(e) => setFilterEtapa(e.target.value)} className="simple-select">
                  <option value="TODAS">Todas as etapas</option>
                  {visibleStages.map((stage) => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="project-list">
              {filteredProjects.map((project) => (
                <button
                  key={project.id}
                  className={selectedId === project.id ? 'project-card active' : 'project-card'}
                  onClick={() => setSelectedId(project.id)}
                >
                  <div className="project-card-top">
                    <div className="badges-row">
                      <span className="project-id">{project.id}</span>
                      <span className="badge badge-outline">{project.tipoProjeto}</span>
                      <span className={badgeClass(project)}>{badgeLabel(project)}</span>
                    </div>
                    <div className="project-meta-right">
                      <p>Fechamento: {project.dataFechamento || '—'}</p>
                      <p>Envio: {project.dataEnvioProjeto || '—'}</p>
                    </div>
                  </div>
                  <div>
                    <p className="project-name">{project.cliente}</p>
                    <p className="project-subtitle">{project.cidade} · {project.vendedor}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            {selected && (
              <>
                <div className="panel-header block-header">
                  <div>
                    <h2>Detalhe do projeto</h2>
                    <p>Controle das etapas, observações e datas operacionais.</p>
                  </div>
                </div>

                <div className="detail-heading">
                  <h3>{selected.cliente}</h3>
                  <div className="badges-row">
                    <span className="badge badge-outline">{selected.id}</span>
                    <span className="badge badge-outline">{selected.tipoProjeto}</span>
                  </div>
                </div>

                <div className="info-grid">
                  <InfoBox label="Cidade" value={selected.cidade} />
                  <InfoBox label="Vendedor" value={selected.vendedor} />
                  <InfoBox label="Etapa atual" value={selected.etapaAtual} />
                  <InfoBox label="Fechamento" value={selected.dataFechamento || '—'} />
                  <InfoBox label="Envio do projeto" value={selected.dataEnvioProjeto || '—'} />
                  <InfoBox label="Instalação" value={selected.dataInstalacao || '—'} />
                  <InfoBox label="Vistoria solicitada" value={selected.dataVistoriaSolicitada || '—'} />
                  <InfoBox label="Próxima etapa" value={getNextStage(selected) || 'Finalizado'} />
                </div>

                {selected.tipoProjeto === 'CELESC' && (
                  <div className="subpanel">
                    <div className="subpanel-title-wrap">
                      <h4>Pendências CELESC</h4>
                      <p>Essas pendências bloqueiam partes do fluxo.</p>
                    </div>
                    <div className="two-col-grid">
                      <div>
                        <label>Troca de titularidade pendente</label>
                        <select
                          value={selected.pendenciaTitularidade ? 'SIM' : 'NAO'}
                          onChange={(e) => updateSelectedField('pendenciaTitularidade', e.target.value === 'SIM')}
                          className="simple-select full"
                        >
                          <option value="SIM">Sim</option>
                          <option value="NAO">Não</option>
                        </select>
                      </div>
                      <div>
                        <label>Troca de padrão pendente</label>
                        <select
                          value={selected.pendenciaPadrao ? 'SIM' : 'NAO'}
                          onChange={(e) => updateSelectedField('pendenciaPadrao', e.target.value === 'SIM')}
                          className="simple-select full"
                        >
                          <option value="SIM">Sim</option>
                          <option value="NAO">Não</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="subpanel">
                  <div className="subpanel-title-wrap">
                    <h4>Controle de correção e reprova</h4>
                    <p>Use principalmente em Projeto postado e Vistoria solicitada.</p>
                  </div>
                  <div className="two-col-grid">
                    <div>
                      <label>Precisa de correção</label>
                      <select
                        value={selected.precisaCorrecao ? 'SIM' : 'NAO'}
                        onChange={(e) => updateSelectedField('precisaCorrecao', e.target.value === 'SIM')}
                        className="simple-select full"
                      >
                        <option value="SIM">Sim</option>
                        <option value="NAO">Não</option>
                      </select>
                    </div>
                    <div>
                      <label>Reprovado</label>
                      <select
                        value={selected.reprovado ? 'SIM' : 'NAO'}
                        onChange={(e) => updateSelectedField('reprovado', e.target.value === 'SIM')}
                        className="simple-select full"
                      >
                        <option value="SIM">Sim</option>
                        <option value="NAO">Não</option>
                      </select>
                    </div>
                    <div className="full-span">
                      <label>Motivo da correção</label>
                      <textarea
                        value={selected.motivoCorrecao}
                        onChange={(e) => updateSelectedField('motivoCorrecao', e.target.value)}
                        placeholder="Descreva o que precisa corrigir"
                      />
                    </div>
                    <div className="full-span">
                      <label>Motivo da reprovação</label>
                      <textarea
                        value={selected.motivoReprovacao}
                        onChange={(e) => updateSelectedField('motivoReprovacao', e.target.value)}
                        placeholder="Descreva o motivo da reprovação"
                      />
                    </div>
                  </div>
                </div>

                <div className="field-block">
                  <label>Observação geral</label>
                  <textarea
                    value={selected.observacaoGeral}
                    onChange={(e) => updateSelectedField('observacaoGeral', e.target.value)}
                    placeholder="Observações do projeto"
                  />
                </div>

                {blockMessage ? <div className="alert error">{blockMessage}</div> : null}

                <div className="action-row">
                  <button className="button primary" onClick={tryAdvanceStage} disabled={!getNextStage(selected)}>
                    <ArrowRight size={16} /> Avançar etapa
                  </button>
                  <span className="badge badge-outline">Fluxo: {selected.tipoProjeto}</span>
                </div>

                <div className="timeline-block">
                  <h4>Linha do tempo</h4>
                  <div className="timeline-list">
                    {selected.historico.map((item, index) => (
                      <div className="timeline-item" key={`${item.data}-${index}`}>
                        <span className="timeline-date">{item.data}</span>
                        <span className="timeline-text">{item.texto}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="kanban-grid">
          {visibleStages.map((stage) => (
            <div className="kanban-column" key={stage}>
              <div className="kanban-header">
                <h3>{stage}</h3>
                <p>{filteredProjects.filter((p) => p.etapaAtual === stage).length} projeto(s)</p>
              </div>
              <div className="kanban-list">
                {filteredProjects
                  .filter((p) => p.etapaAtual === stage)
                  .map((project) => (
                    <button key={project.id} className="kanban-card" onClick={() => { setSelectedId(project.id); setTab('lista'); }}>
                      <div className="badges-row">
                        <span className="project-id">{project.id}</span>
                        <span className="badge badge-outline">{project.tipoProjeto}</span>
                      </div>
                      <p className="project-name">{project.cliente}</p>
                      <p className="project-subtitle">{project.cidade}</p>
                      <div className="kanban-dates">
                        <p>Fechamento: {project.dataFechamento || '—'}</p>
                        {project.etapaAtual === 'Projeto postado' ? <p>Envio: {project.dataEnvioProjeto || '—'}</p> : null}
                        {project.etapaAtual === 'Vistoria solicitada' ? <p>Vistoria: {project.dataVistoriaSolicitada || '—'}</p> : null}
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {showNewModal ? (
        <div className="modal-backdrop" onClick={() => setShowNewModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cadastrar novo projeto</h3>
            </div>
            <div className="form-grid">
              <div>
                <label>Cliente</label>
                <input value={newProject.cliente} onChange={(e) => setNewProject({ ...newProject, cliente: e.target.value })} placeholder="Nome do cliente" />
              </div>
              <div>
                <label>Cidade</label>
                <input value={newProject.cidade} onChange={(e) => setNewProject({ ...newProject, cidade: e.target.value })} placeholder="Cidade/UF" />
              </div>
              <div>
                <label>Vendedor</label>
                <input value={newProject.vendedor} onChange={(e) => setNewProject({ ...newProject, vendedor: e.target.value })} placeholder="Vendedor responsável" />
              </div>
              <div>
                <label>Tipo do projeto</label>
                <select value={newProject.tipoProjeto} onChange={(e) => setNewProject({ ...newProject, tipoProjeto: e.target.value as TipoProjeto })} className="simple-select full">
                  <option value="CELESC">CELESC</option>
                  <option value="COOP">COOP</option>
                </select>
              </div>
              <div className="full-span">
                <label>Dia do fechamento</label>
                <input type="date" value={newProject.dataFechamento} onChange={(e) => setNewProject({ ...newProject, dataFechamento: e.target.value })} />
              </div>
              <div className="full-span">
                <label>Observação inicial</label>
                <textarea value={newProject.observacaoGeral} onChange={(e) => setNewProject({ ...newProject, observacaoGeral: e.target.value })} placeholder="Observação opcional" />
              </div>
            </div>
            <div className="modal-actions">
              <button className="button secondary" onClick={() => setShowNewModal(false)}>Cancelar</button>
              <button className="button primary" onClick={createProject}>Salvar projeto</button>
            </div>
          </div>
        </div>
      ) : null}

      {showAdvanceModal && selected ? (
        <div className="modal-backdrop" onClick={() => setShowAdvanceModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Registrar dados da próxima etapa</h3>
            </div>
            <div className="form-grid single">
              {getNextStage(selected) === 'Projeto postado' ? (
                <div className="full-span">
                  <label>Data do envio do projeto</label>
                  <input type="date" value={advanceData.dataEnvioProjeto} onChange={(e) => setAdvanceData({ ...advanceData, dataEnvioProjeto: e.target.value })} />
                </div>
              ) : null}

              {getNextStage(selected) === 'Vistoria solicitada' ? (
                <>
                  <div className="full-span">
                    <label>Dia da instalação</label>
                    <input type="date" value={advanceData.dataInstalacao} onChange={(e) => setAdvanceData({ ...advanceData, dataInstalacao: e.target.value })} />
                  </div>
                  <div className="full-span">
                    <label>Dia da vistoria solicitada</label>
                    <input type="date" value={advanceData.dataVistoriaSolicitada} onChange={(e) => setAdvanceData({ ...advanceData, dataVistoriaSolicitada: e.target.value })} />
                  </div>
                </>
              ) : null}

              {advanceError ? <div className="alert error">{advanceError}</div> : null}
            </div>
            <div className="modal-actions">
              <button className="button secondary" onClick={() => setShowAdvanceModal(false)}>Cancelar</button>
              <button className="button primary" onClick={confirmAdvance}>Confirmar avanço</button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
