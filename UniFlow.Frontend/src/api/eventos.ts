

import { http } from './http';

export interface EventoDto {
  eventoId: number;
  titulo: string;
  tipoEvento: string;
  dataHoraInicio: string; 
  dataHoraFim: string;    
  local?: string | null;
  descricao?: string | null;
  estado: string;
  dataHoraEnvio: string;  

  estudanteId: number;
  disciplinaId: number;
  categoriaId: number;

  nomeDisciplina: string;
  nomeCategoria: string;
}

export function listarEventos(params: {
  estudanteId: number;
  inicio?: string;
  fim?: string;
}) {
  const qs = new URLSearchParams();
  qs.set('estudanteId', String(params.estudanteId));
  if (params.inicio) qs.set('inicio', params.inicio);
  if (params.fim) qs.set('fim', params.fim);

  return http.get<EventoDto[]>(`/Eventos?${qs.toString()}`);
}

export function listarEventosMes(params: {
  estudanteId: number;
  ano: number;
  mes: number;
}) {
  const qs = new URLSearchParams();
  qs.set('estudanteId', String(params.estudanteId));
  qs.set('ano', String(params.ano));
  qs.set('mes', String(params.mes));

  return http.get<EventoDto[]>(`/Eventos/mes?${qs.toString()}`);
}

export function obterEventoPorId(params: { estudanteId: number; eventoId: number }) {
  const qs = new URLSearchParams();
  qs.set('estudanteId', String(params.estudanteId));

  return http.get<EventoDto>(`/Eventos/${params.eventoId}?${qs.toString()}`);
}


export interface CriarEventoPayload {
  titulo: string;
  tipoEvento: string;
  dataHoraInicio: string;
  dataHoraFim: string;    
  local?: string | null;
  descricao?: string | null;
  estado?: string | null;
  dataHoraEnvio: string;  

  disciplinaId: number;
  categoriaId: number;
}

export function criarEvento(payload: CriarEventoPayload) {
  return http.post<EventoDto>('/Eventos', payload);
}

export function apagarEvento(eventoId: number) {
  return http.del<void>(`/Eventos/${eventoId}`);
}

