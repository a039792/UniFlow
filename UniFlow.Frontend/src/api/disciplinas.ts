import { http } from './http';

export interface DisciplinaDto {
  disciplinaId: number;
  nomeDisciplina: string;
  totalEventos: number;
}

export function listarDisciplinas() {
  return http.get<DisciplinaDto[]>('/Disciplinas');
}

export function criarDisciplina(nomeDisciplina: string) {
  return http.post<DisciplinaDto>('/Disciplinas', { nomeDisciplina });
}

export function atualizarDisciplina(disciplinaId: number, nomeDisciplina: string) {
  return http.put<void>(`/Disciplinas/${disciplinaId}`, { nomeDisciplina });
}

export function apagarDisciplina(disciplinaId: number) {
  return http.del<void>(`/Disciplinas/${disciplinaId}`);
}
