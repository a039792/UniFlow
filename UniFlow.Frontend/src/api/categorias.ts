import { http } from './http';

export interface CategoriaDto {
  categoriaId: number;
  nomeCategoria: string;
  totalEventos: number;
}

export function listarCategorias() {
  return http.get<CategoriaDto[]>('/Categorias');
}

export function criarCategoria(nomeCategoria: string) {
  return http.post<CategoriaDto>('/Categorias', { nomeCategoria });
}

export function atualizarCategoria(categoriaId: number, nomeCategoria: string) {
  return http.put<void>(`/Categorias/${categoriaId}`, { nomeCategoria });
}

export function apagarCategoria(categoriaId: number) {
  return http.del<void>(`/Categorias/${categoriaId}`);
}
