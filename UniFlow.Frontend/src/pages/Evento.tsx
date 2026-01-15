// import React, { useState } from 'react';
// import {
//   IonPage,
//   IonModal,
//   IonButtons,
//   IonButton,
//   IonIcon,
//   IonItem,
//   IonInput,
//   IonRadioGroup,
//   IonRadio,
//   IonFooter,
//   IonLabel,
//   IonHeader,
//   IonToolbar,
//   IonTitle,
//   IonRange,
//   IonText,
// } from '@ionic/react';
// import { closeOutline } from 'ionicons/icons';

// import FullCalendar from '@fullcalendar/react';
// import dayGridPlugin from '@fullcalendar/daygrid';
// import timeGridPlugin from '@fullcalendar/timegrid';
// import interactionPlugin from '@fullcalendar/interaction';

// import {
//   EventApi,
//   DateSelectArg,
//   EventClickArg,
//   EventContentArg,
// } from '@fullcalendar/core';

// import { INITIAL_EVENTS, createEventId } from './Eventos-uteis';
// import styled from 'styled-components';
// import AppHeader from '../components/AppHeader';

// const EventosContent = styled.div`
//   --background: #121212;
//   background: #121212;
//   color: #e0e0e0;
//   padding: 1rem;
//   min-height: 100vh;
// `;

// const CalendarTopbar = styled.div`
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   margin-bottom: 0.75rem;

//   .wknds {
//     display: flex;
//     align-items: center;
//     gap: 0.35rem;
//     font-size: 0.95rem;
//   }

//   .count {
//     font-size: 0.95rem;
//     opacity: 0.8;
//   }

//   input[type='checkbox'] {
//     accent-color: var(--ion-color-primary);
//   }

//   @media (max-width: 768px) {
//     flex-direction: column;
//     align-items: flex-start;
//     gap: 0.5rem;
//   }
// `;

// const CalendarWrapper = styled.div`
//   background: #1e1e1e;
//   border-radius: 16px;
//   padding: 0.5rem;
//   box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);

//   .fc {
//     --fc-border-color: #333;
//     --fc-page-bg-color: #1e1e1e;
//     --fc-neutral-bg-color: #222;
//     --fc-today-bg-color: rgba(244, 129, 33, 0.15);
//     --fc-now-indicator-color: var(--ion-color-primary);
//     --fc-event-bg-color: var(--ion-color-primary);
//     --fc-event-border-color: var(--ion-color-primary);
//     --fc-event-text-color: #fff;
//   }

//   .fc-toolbar-title {
//     font-size: 1.1rem;
//   }
// `;

// const ModalContent = styled.div`
//   padding: 1rem;
//   background: #1e1e1e;
//   color: #fff;
//   min-height: 260px;
// `;

// // -----------------------------------------------------------
// // Componente principal
// // -----------------------------------------------------------

// const EventoPage: React.FC = () => {
//   const [weekendsVisible, setWeekendsVisible] = useState(true);
//   const [currentEvents, setCurrentEvents] = useState<EventApi[]>([]);

//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [pendingSelect, setPendingSelect] = useState<DateSelectArg | null>(null);

//   const [newEventTitle, setNewEventTitle] = useState('');
//   const [newEventCategory, setNewEventCategory] = useState('amarela');
//   const [difficulty, setDifficulty] = useState<number>(5);

//   const handleWeekendsToggle = () => {
//     setWeekendsVisible(!weekendsVisible);
//   };

//   const handleDateSelect = (selectInfo: DateSelectArg) => {
//     setPendingSelect(selectInfo);
//     setIsModalOpen(true);
//   };

//   const handleEventClick = (clickInfo: EventClickArg) => {
//     if (window.confirm(`Remover o evento '${clickInfo.event.title}'?`)) {
//       clickInfo.event.remove();
//     }
//   };

//   const handleEvents = (events: EventApi[]) => {
//     setCurrentEvents(events);
//   };

//   const renderEventContent = (eventInfo: EventContentArg) => {
//     return (
//       <>
//         <b>{eventInfo.timeText}</b>
//         <i> {eventInfo.event.title}</i>
//       </>
//     );
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//     setPendingSelect(null);
//     setNewEventTitle('');
//     setNewEventCategory('amarela');
//     setDifficulty(5);
//   };

//   const salvarEvento = () => {
//     if (!pendingSelect) {
//       closeModal();
//       return;
//     }

//     const title = newEventTitle.trim();
//     if (!title) {
//       return;
//     }

//     const calendarApi = pendingSelect.view.calendar;
//     calendarApi.unselect();

//     calendarApi.addEvent({
//       id: createEventId(),
//       title,
//       start: pendingSelect.startStr,
//       end: pendingSelect.endStr,
//       allDay: pendingSelect.allDay,
//       extendedProps: {
//         category: newEventCategory,
//         difficulty,
//       },
//     });

//     closeModal();
//   };

//   return (
//     <IonPage>
//       {/* Header reutilizável */}
//       <AppHeader showSearchbar={true} />

//       <EventosContent>
//         {/* Top bar acima do calendário */}
//         <CalendarTopbar>
//           <label className="wknds">
//             <input
//               type="checkbox"
//               checked={weekendsVisible}
//               onChange={handleWeekendsToggle}
//             />
//             Mostrar fins de semana
//           </label>
//           <div className="count">Eventos: {currentEvents.length}</div>
//         </CalendarTopbar>

//         {/* Calendário */}
//         <CalendarWrapper>
//           <FullCalendar
//             plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
//             headerToolbar={{
//               left: 'prev,next today',
//               center: 'title',
//               right: 'dayGridMonth,timeGridWeek,timeGridDay',
//             }}
//             initialView="dayGridMonth"
//             editable={true}
//             selectable={true}
//             selectMirror={true}
//             dayMaxEvents={true}
//             weekends={weekendsVisible}
//             initialEvents={INITIAL_EVENTS}
//             select={handleDateSelect}
//             eventClick={handleEventClick}
//             eventsSet={handleEvents}
//             eventContent={renderEventContent}
//             height="auto"
//           />
//         </CalendarWrapper>
//       </EventosContent>

//       {/* Modal de criação de evento */}
//       <IonModal isOpen={isModalOpen} onDidDismiss={closeModal}>
//         <IonHeader>
//           <IonToolbar>
//             <IonTitle>Novo Evento</IonTitle>
//             <IonButtons slot="end">
//               <IonButton onClick={closeModal}>
//                 <IonIcon icon={closeOutline} />
//               </IonButton>
//             </IonButtons>
//           </IonToolbar>
//         </IonHeader>

//         <ModalContent>
//           <IonItem>
//             <IonInput
//               label="Título do evento"
//               labelPlacement="stacked"
//               value={newEventTitle}
//               placeholder="Ex: Entrega de trabalho"
//               onIonChange={(e) => setNewEventTitle(e.detail.value ?? '')}
//             />
//           </IonItem>

//           <IonItem>
//             <IonLabel position="stacked">Categoria</IonLabel>
//           </IonItem>
//           <IonItem>
//             <IonRadioGroup
//               value={newEventCategory}
//               onIonChange={(e) => setNewEventCategory(e.detail.value)}
//             >
//               <IonRadio value="amarela">Categoria Amarela</IonRadio>
//               <br />
//               <IonRadio value="azul">Categoria Azul</IonRadio>
//               <br />
//               <IonRadio value="laranja">Categoria Laranja</IonRadio>
//               <br />
//               <IonRadio value="verde">Categoria Verde</IonRadio>
//               <br />
//               <IonRadio value="vermelha">Categoria Vermelha</IonRadio>
//             </IonRadioGroup>
//           </IonItem>

//           <IonItem>
//             <IonText>Nível de dificuldade</IonText>
//             <IonRange
//               min={0}
//               max={10}
//               pin={true}
//               ticks={true}
//               snaps={true}
//               value={difficulty}
//               onIonChange={(e) => setDifficulty(e.detail.value as number)}
//             />
//           </IonItem>
//         </ModalContent>

//         <IonFooter>
//           <IonToolbar>
//             <IonButtons slot="end">
//               <IonButton onClick={salvarEvento}>Salvar</IonButton>
//               <IonButton fill="clear" onClick={closeModal}>
//                 Cancelar
//               </IonButton>
//             </IonButtons>
//           </IonToolbar>
//         </IonFooter>
//       </IonModal>
//     </IonPage>
//   );
// };

// export default EventoPage;

import React, { useEffect, useMemo, useState } from 'react';
import {
  IonPage,
  IonModal,
  IonButtons,
  IonButton,
  IonIcon,
  IonItem,
  IonInput,
  IonFooter,
  IonLabel,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonRange,
  IonText,
  IonDatetime,
} from '@ionic/react';
import { closeOutline } from 'ionicons/icons';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

import type {
  DateSelectArg,
  EventClickArg,
  EventContentArg,
  DatesSetArg,
  EventInput,
} from '@fullcalendar/core';

import styled from 'styled-components';
import AppHeader from '../components/AppHeader';

import { obterPerfil } from '../api/auth';
import { listarEventosMes, criarEvento, apagarEvento, type EventoDto } from '../api/eventos';

const EventosContent = styled.div`
  background: #121212;
  color: #e0e0e0;
  padding: 1rem;
  min-height: 100vh;
`;

const CalendarTopbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;

  .wknds {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.95rem;
  }

  .count {
    font-size: 0.95rem;
    opacity: 0.8;
  }

  input[type='checkbox'] {
    accent-color: var(--ion-color-primary);
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const CalendarWrapper = styled.div`
  background: #1e1e1e;
  border-radius: 16px;
  padding: 0.5rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);

  .fc {
    --fc-border-color: #333;
    --fc-page-bg-color: #1e1e1e;
    --fc-neutral-bg-color: #222;
    --fc-today-bg-color: rgba(244, 129, 33, 0.15);
    --fc-now-indicator-color: var(--ion-color-primary);
    --fc-event-bg-color: var(--ion-color-primary);
    --fc-event-border-color: var(--ion-color-primary);
    --fc-event-text-color: #fff;
  }

  .fc-toolbar-title {
    font-size: 1.1rem;
  }
`;

const ModalContent = styled.div`
  padding: 1rem;
  background: #1e1e1e;
  color: #fff;
  min-height: 320px;
`;

function toIso(dt: Date) {
  return dt.toISOString();
}

function mapBackendToCalendarEvent(e: EventoDto): EventInput {
  return {
    id: String(e.eventoId),
    title: e.titulo,
    start: e.dataHoraInicio,
    end: e.dataHoraFim,
    allDay: false,
    extendedProps: {
      disciplina: e.nomeDisciplina,
      categoria: e.nomeCategoria,
      backendId: e.eventoId,
    },
  };
}

const EventoPage: React.FC = () => {
  const [weekendsVisible, setWeekendsVisible] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingSelect, setPendingSelect] = useState<DateSelectArg | null>(null);

  const [newEventTitle, setNewEventTitle] = useState('');
  const [difficulty, setDifficulty] = useState<number>(5);

  const [perfilId, setPerfilId] = useState<number | null>(null);

  // eventos que o calendário vai renderizar
  const [calendarEvents, setCalendarEvents] = useState<EventInput[]>([]);
  const total = useMemo(() => calendarEvents.length, [calendarEvents]);

  // mês/ano atual do calendário
  const [mesAno, setMesAno] = useState<{ ano: number; mes: number }>(() => {
    const now = new Date();
    return { ano: now.getFullYear(), mes: now.getMonth() + 1 };
  });

  const handleWeekendsToggle = () => setWeekendsVisible(v => !v);

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setPendingSelect(selectInfo);
    setIsModalOpen(true);
  };

  const handleEventClick = async (clickInfo: EventClickArg) => {
    const idStr = clickInfo.event.id;
    const backendId = Number(idStr);

    if (!backendId || Number.isNaN(backendId)) {
      // se por algum motivo tiver evento sem id do backend
      if (window.confirm(`Remover o evento '${clickInfo.event.title}'?`)) {
        clickInfo.event.remove();
      }
      return;
    }

    if (!window.confirm(`Remover o evento '${clickInfo.event.title}'?`)) return;

    try {
      await apagarEvento(backendId);
      clickInfo.event.remove(); // remove do calendário
      setCalendarEvents(prev => prev.filter(ev => String(ev.id) !== String(backendId)));
    } catch (e) {
      console.error(e);
      alert('Não foi possível remover no servidor.');
    }
  };

  const renderEventContent = (eventInfo: EventContentArg) => (
    <>
      <b>{eventInfo.timeText}</b>
      <i> {eventInfo.event.title}</i>
    </>
  );

  const closeModal = () => {
    setIsModalOpen(false);
    setPendingSelect(null);
    setNewEventTitle('');
    setDifficulty(5);
  };

  // carrega perfil + eventos do mês atual
  useEffect(() => {
    (async () => {
      try {
        const perfil = await obterPerfil();
        setPerfilId(perfil.estudanteId);
        localStorage.setItem('uniflowUser', JSON.stringify(perfil));
      } catch (e) {
        console.error(e);
        // se não está autenticado, manda para login
        window.location.href = '/login';
      }
    })();
  }, []);

  // sempre que tiver perfil e mudar mês/ano => vai buscar ao backend
  useEffect(() => {
    if (!perfilId) return;

    (async () => {
      try {
        const lista = await listarEventosMes({
          estudanteId: perfilId,
          ano: mesAno.ano,
          mes: mesAno.mes,
        });

        const mapped = lista.map(mapBackendToCalendarEvent);
        setCalendarEvents(mapped);
      } catch (e) {
        console.error(e);
        alert('Falha a carregar eventos do servidor.');
      }
    })();
  }, [perfilId, mesAno.ano, mesAno.mes]);

  const onDatesSet = (arg: DatesSetArg) => {
    // FullCalendar dá-nos uma data dentro do mês exibido
    const d = arg.view.currentStart;
    setMesAno({ ano: d.getFullYear(), mes: d.getMonth() + 1 });
  };

  const salvarEvento = async () => {
    if (!pendingSelect) return closeModal();

    const title = newEventTitle.trim();
    if (!title) return;

    // intervalo selecionado no calendário
    const start = new Date(pendingSelect.startStr);
    const end = pendingSelect.endStr ? new Date(pendingSelect.endStr) : new Date(start.getTime() + 60 * 60 * 1000);

    // ✅ escolha rápida para entregar HOJE:
    // (ideal é carregar listas reais de disciplinas/categorias, mas isto já funciona)
    const disciplinaId = 1;
    const categoriaId = 1;

    try {
      const criado = await criarEvento({
        titulo: title,
        tipoEvento: 'Personalizado',
        dataHoraInicio: toIso(start),
        dataHoraFim: toIso(end),
        local: null,
        descricao: `Dificuldade: ${difficulty}/10`,
        estado: 'pendente',
        // “quando enviar notificação” (para já: 30 min antes do início)
        dataHoraEnvio: toIso(new Date(start.getTime() - 30 * 60 * 1000)),
        disciplinaId,
        categoriaId,
      });

      // adiciona imediatamente no calendário (e também no state)
      const novoEvent = mapBackendToCalendarEvent(criado);
      setCalendarEvents(prev => [...prev, novoEvent]);

      // limpa seleção do calendário
      pendingSelect.view.calendar.unselect();

      closeModal();
    } catch (e) {
      console.error(e);
      alert('Não foi possível criar o evento no servidor.');
    }
  };

  return (
    <IonPage>
      <AppHeader showSearchbar={true} />

      <EventosContent>
        <CalendarTopbar>
          <label className="wknds">
            <input type="checkbox" checked={weekendsVisible} onChange={handleWeekendsToggle} />
            Mostrar fins de semana
          </label>

          <div className="count">Eventos: {total}</div>
        </CalendarTopbar>

        <CalendarWrapper>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            initialView="dayGridMonth"
            editable={false} // para não “arrastar” sem atualizar backend
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={weekendsVisible}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventContent={renderEventContent}
            events={calendarEvents}
            datesSet={onDatesSet}
            height="auto"
          />
        </CalendarWrapper>
      </EventosContent>

      {/* MODAL */}
      <IonModal isOpen={isModalOpen} onDidDismiss={closeModal}>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Novo Evento</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={closeModal}>
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>

        <ModalContent>
          <IonItem>
            <IonInput
              label="Título do evento"
              labelPlacement="stacked"
              value={newEventTitle}
              placeholder="Ex: Entrega de trabalho"
              onIonChange={(e) => setNewEventTitle(e.detail.value ?? '')}
            />
          </IonItem>

          <IonItem>
            <IonLabel position="stacked">Data selecionada</IonLabel>
          </IonItem>

          <IonItem>
            <IonDatetime
              presentation="date-time"
              value={pendingSelect?.startStr}
              readonly={true}
            />
          </IonItem>

          <IonItem>
            <IonText>Nível de dificuldade</IonText>
          </IonItem>

          <IonItem>
            <IonRange
              min={0}
              max={10}
              pin={true}
              ticks={true}
              snaps={true}
              value={difficulty}
              onIonChange={(e) => setDifficulty(Number(e.detail.value))}
            />
          </IonItem>

          <p style={{ opacity: 0.75, marginTop: 12 }}>
            Nota: para entrega rápida, Disciplina e Categoria estão fixas (ID=1).  
            Depois ligamos às listas reais.
          </p>
        </ModalContent>

        <IonFooter>
          <IonToolbar>
            <IonButtons slot="end">
              <IonButton onClick={salvarEvento}>Salvar</IonButton>
              <IonButton fill="clear" onClick={closeModal}>
                Cancelar
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonFooter>
      </IonModal>
    </IonPage>
  );
};

export default EventoPage;
