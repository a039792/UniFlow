export interface PerfilEstudante {
  estudanteId: number;
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
  dataRegisto: string;
}

export async function obterPerfilEstudante(): Promise<PerfilEstudante> {
  const resp = await fetch('https://localhost:7216/api/Estudantes/me', {
    method: 'GET',
    credentials: 'include', // envia o cookie de autenticação do Google/ASP.NET
  });

  if (!resp.ok) {
    throw new Error(`Erro ao obter perfil: HTTP ${resp.status}`);
  }

  const data = await resp.json();
  return data as PerfilEstudante;
}