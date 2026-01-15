import React, { useEffect, useState } from 'react';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonIcon,
  IonAvatar,
  IonSearchbar,
  IonChip,
  IonLabel,
  IonButton,
} from '@ionic/react';
import { menuOutline, closeCircle } from 'ionicons/icons';

interface UniflowUser {
  nomeCompleto: string;
  email: string;
  numeroEstudante: string;
}

interface AppHeaderProps {
  showSearchbar?: boolean;
}

const AppHeader: React.FC<AppHeaderProps> = ({ showSearchbar = true }) => {
  const [user, setUser] = useState<UniflowUser | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('uniflowUser');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Erro a ler uniflowUser do localStorage', e);
    }
  }, []);

  const displayName = user?.nomeCompleto ?? 'Estudante';

  const handleLogout = () => {
    localStorage.removeItem('uniflowUser');
    window.location.href = 'https://localhost:7216/api/Authentication/logout';
  };

  return (
    <IonHeader>
      <IonToolbar className="app-toolbar">
        <IonButtons slot="start">
          <IonMenuButton className="toolbar-icon" autoHide={false}>
            <IonIcon slot="icon-only" icon={menuOutline} />
          </IonMenuButton>

          <IonAvatar className="toolbar-logo">
            <img src="/logo.png" alt="Logo UniFlow" />
          </IonAvatar>
        </IonButtons>

        {showSearchbar && <IonSearchbar showClearButton="always" />}

        <IonChip slot="end">
          <IonAvatar>
            <img alt="Foto de perfil" src="/perfil.jpg" />
          </IonAvatar>
          <IonLabel>{displayName}</IonLabel>
          <IonButton fill="clear" onClick={handleLogout}>
            <IonIcon icon={closeCircle} />
          </IonButton>
        </IonChip>
      </IonToolbar>
    </IonHeader>
  );
};

export default AppHeader;