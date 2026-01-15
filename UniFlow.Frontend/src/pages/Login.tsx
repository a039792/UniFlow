import React from 'react';
import {IonPage, IonContent, IonCard, IonCardContent, IonButton, IonIcon} from '@ionic/react';
import { logoGoogle, personCircleOutline } from 'ionicons/icons';
import styled from 'styled-components';
import { LOGIN_URL } from '../api/auth';

const BackgroundContent = styled(IonContent)`
  --background: none; /* limpar var do ionic */
  background: url('/image1.jpg') no-repeat center center / cover;
`;


const FlexCenter = styled.div`
  min-height: 100vh;        /* garante altura total do ecrã */
  display: flex;
  align-items: center;      /* centra verticalmente */
  justify-content: center;  /* centra horizontalmente */
  padding: 24px;            /* espaço nas laterais em mobile */
  box-sizing: border-box;
`;


const GlassCard = styled(IonCard)`
  max-width: 420px;
  width: 100%;
  --background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 6px 18px rgba(0,0,0,0.12);
  padding: 18px;
  border-radius: 14px;
`;

const Title = styled.h2`
  color: #fff;
  text-align: center;
  font-weight: 300;
  margin: 6px 0 14px;

  span { font-weight: 600; }
`;

const AvatarContainer = styled.div`
  margin-bottom: 12px;
  text-align: center;
`;

const GoogleButton = styled(IonButton)`
  --background: #4285f4;
  --background-hover: #357ae8;
  --color: #fff;
  margin-top: 8px;
`;


const LoginPage: React.FC = () => {
  const handleLogin = () => {
    window.location.assign(LOGIN_URL);
};

  return (
    <IonPage>
      <BackgroundContent fullscreen>
        <FlexCenter>
          <GlassCard>
            <IonCardContent>
              <AvatarContainer>
                <IonIcon icon={personCircleOutline} style={{ fontSize: '72px', color: '#e6e6e6' }} />
              </AvatarContainer>

              <Title>Olá, <span>Estudante!</span></Title>

              <GoogleButton expand="full" onClick={handleLogin}>
                <IonIcon slot="start" icon={logoGoogle} />
                ENTRAR COM GOOGLE
              </GoogleButton>
            </IonCardContent>
          </GlassCard>
        </FlexCenter>
      </BackgroundContent>
    </IonPage>
  );
};

export default LoginPage;
