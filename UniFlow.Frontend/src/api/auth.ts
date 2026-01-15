import { API_BASE_URL } from './config';
import { http } from './http';

export const LOGIN_URL = `${API_BASE_URL}/Authentication/login`;

export interface RegistoPayload {
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
}

export interface RegistoResponse {
  estudanteId: number;
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
}

export function finalizarRegisto(payload: RegistoPayload) {
  return http.post<RegistoResponse>(
    '/Estudantes/finalizar-registro',
    payload
  );
}

export interface PerfilResponse {
  estudanteId: number;
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
}

export function obterPerfil() {
  return http.get<PerfilResponse>('/Estudantes/atual');
}
