import React, { useEffect, useMemo, useState } from 'react';
import {
  IonPage,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonDatetime,
  IonLabel,
} from '@ionic/react';
import styled from 'styled-components';

import AppHeader from '../components/AppHeader';
import { obterPerfil } from '../api/auth';
import { listarEventos } from '../api/eventos';
import type { EventoDto } from '../api/eventos';

/* STYLES  */

const DashboardContent = styled.div`
  background: #121212;
  color: #e0e0e0;
  padding: 1rem;
  min-height: 100vh;
`;

const SectionTitle = styled.h2`
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 0.6rem 0;
  color: var(--ion-color-primary);
`;

const EventCard = styled(IonCard)`
  --background: #1e1e1e;
  border-radius: 14px;
  margin-bottom: 0.75rem;
  color: #e0e0e0;
`;


const CardTitle = styled.h3`
  margin: 0;
  color: #ffffff;
  font-weight: 800;
  font-size: 1rem;
`;


const SmallLabel = styled(IonLabel)`
  font-size: 0.8rem;
  opacity: 0.9;
  color: #bdbdbd;
  display: block;
  margin-top: 0.35rem;
`;


const CardText = styled.p`
  margin: 0.15rem 0 0 0;
  color: #e0e0e0;
  font-size: 0.92rem;
`;

const Highlight = styled.span`
  color: var(--ion-color-primary);
  font-weight: 700;
`;


function formatarDataHora(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function horasAte(iso: string) {
  const agora = new Date().getTime();
  const inicio = new Date(iso).getTime();
  const diffMs = inicio - agora;
  const h = Math.floor(diffMs / (1000 * 60 * 60));
  return h;
}

const DashboardPage: React.FC = () => {
  const [eventos, setEventos] = useState<EventoDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregarDados() {
      try {
        setErro(null);

        // 1) Perfil (cookie)
        const perfil = await obterPerfil();
        localStorage.setItem('uniflowUser', JSON.stringify(perfil));

        // 2) Eventos do estudante
        const lista = await listarEventos({
          estudanteId: perfil.estudanteId,
        });

        setEventos(lista);
      } catch (e) {
        console.error('Erro ao carregar dashboard:', e);
        setErro('Não foi possível carregar os dados. Faz login novamente.');
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, []);

  const agora = useMemo(() => new Date(), []);
  const fim48h = useMemo(() => new Date(agora.getTime() + 48 * 60 * 60 * 1000), [agora]);
  const fim24h = useMemo(() => new Date(agora.getTime() + 24 * 60 * 60 * 1000), [agora]);

  const proximosEventos = useMemo(() => {
    return eventos
      .filter((e) => {
        const ini = new Date(e.dataHoraInicio);
        return ini >= agora && ini <= fim48h;
      })
      .sort((a, b) => new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime());
  }, [eventos, agora, fim48h]);

  const eventosCriticos = useMemo(() => {
    return eventos
      .filter((e) => {
        const ini = new Date(e.dataHoraInicio);
        return ini >= agora && ini <= fim24h;
      })
      .sort((a, b) => new Date(a.dataHoraInicio).getTime() - new Date(b.dataHoraInicio).getTime());
  }, [eventos, agora, fim24h]);

  if (loading) {
    return (
      <IonPage>
        <AppHeader showSearchbar />
        <DashboardContent>
          <CardText>A carregar dados…</CardText>
        </DashboardContent>
      </IonPage>
    );
  }

  return (
    <IonPage id="main-content">
      <AppHeader showSearchbar />

      <DashboardContent>
        <IonGrid fixed>
          <IonRow>

            {/* COLUNA 1 — PRÓXIMOS EVENTOS (48H)  */}
            <IonCol size="12" sizeLg="4">
              <SectionTitle>Próximos eventos (2 dias)</SectionTitle>

              {erro && (
                <EventCard>
                  <IonCardHeader>
                    <CardTitle>Ops…</CardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <CardText>{erro}</CardText>
                    <CardText>
                      <Highlight>Dica:</Highlight> confirma se o backend está aberto e se o login está válido.
                    </CardText>
                  </IonCardContent>
                </EventCard>
              )}

              {!erro && proximosEventos.length === 0 && (
                <CardText>Não tens eventos nas próximas 48h.</CardText>
              )}

              {!erro && proximosEventos.map((ev) => (
                <EventCard key={ev.eventoId}>
                  <IonCardHeader>
                    <CardTitle>{ev.titulo}</CardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <SmallLabel>Data</SmallLabel>
                    <CardText>{formatarDataHora(ev.dataHoraInicio)}</CardText>

                    <SmallLabel>Disciplina</SmallLabel>
                    <CardText>{ev.nomeDisciplina || '-'}</CardText>

                    <SmallLabel>Categoria</SmallLabel>
                    <CardText>{ev.nomeCategoria || '-'}</CardText>
                  </IonCardContent>
                </EventCard>
              ))}
            </IonCol>

            {/* COLUNA 2 — CALENDÁRIO + RESUMO */}
            <IonCol size="12" sizeLg="5">
              <SectionTitle>Visão rápida</SectionTitle>

              <EventCard>
                <IonCardHeader>
                  <CardTitle>Calendário</CardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <IonDatetime presentation="date" />
                </IonCardContent>
              </EventCard>

              <EventCard>
                <IonCardHeader>
                  <CardTitle>Resumo</CardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <CardText>
                    Tens <Highlight>{eventos.length}</Highlight> evento(s) registado(s).
                  </CardText>

                  <CardText>
                    <Highlight>{proximosEventos.length}</Highlight> nas próximas 48h e{' '}
                    <Highlight>{eventosCriticos.length}</Highlight> críticos (&lt;24h).
                  </CardText>
                </IonCardContent>
              </EventCard>
            </IonCol>

            {/* COLUNA 3 — EVENTOS CRÍTICOS (24H) */}
            <IonCol size="12" sizeLg="3">
              <SectionTitle>Eventos críticos (&lt;24h)</SectionTitle>

              {!erro && eventosCriticos.length === 0 && (
                <CardText>Sem eventos críticos.</CardText>
              )}

              {!erro && eventosCriticos.map((ev) => (
                <EventCard key={ev.eventoId}>
                  <IonCardHeader>
                    <CardTitle>{ev.titulo}</CardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <CardText>
                      <Highlight>Começa em ~{Math.max(0, horasAte(ev.dataHoraInicio))}h</Highlight>
                    </CardText>

                    <SmallLabel>Data</SmallLabel>
                    <CardText>{formatarDataHora(ev.dataHoraInicio)}</CardText>
                  </IonCardContent>
                </EventCard>
              ))}
            </IonCol>

          </IonRow>
        </IonGrid>
      </DashboardContent>
    </IonPage>
  );
};

export default DashboardPage;
