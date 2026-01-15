import React from 'react';
import {
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonAvatar,
  IonMenuToggle,
} from '@ionic/react';

interface UniflowUser {
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
}

const MenuLateral: React.FC = () => {
  let user: UniflowUser | null = null;

  try {
    const stored = localStorage.getItem('uniflowUser');
    if (stored) {
      user = JSON.parse(stored);
    }
  } catch (e) {
    console.error('Erro a ler uniflowUser no menu', e);
  }

  const displayName = user?.nomeCompleto ?? 'Estudante';
  const displayNumero = user?.numeroEstudante ?? '-';

  return (
    <IonMenu contentId="main-content" type="overlay">
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>UniFlow</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <IonAvatar>
            <img src="/perfil.jpg" alt="Foto de perfil" />
          </IonAvatar>

          <div>
            <strong>{displayName}</strong>
            <p style={{ margin: 0, opacity: 0.7, fontSize: '0.85rem' }}>
              Nº {displayNumero}
            </p>
          </div>
        </div>
        <IonList>
          <IonMenuToggle autoHide={false}>
            <IonItem routerLink="/dashboard">
              <IonLabel>Dashboard</IonLabel>
            </IonItem>
          </IonMenuToggle>

          <IonMenuToggle autoHide={false}>
            <IonItem routerLink="/disciplina">
              <IonLabel>Disciplinas</IonLabel>
            </IonItem>
          </IonMenuToggle>

          <IonMenuToggle autoHide={false}>
            <IonItem routerLink="/categoria">
              <IonLabel>Categorias</IonLabel>
            </IonItem>
          </IonMenuToggle>

          <IonMenuToggle autoHide={false}>
            <IonItem routerLink="/evento">
              <IonLabel>Calendário</IonLabel>
            </IonItem>
          </IonMenuToggle>
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default MenuLateral;