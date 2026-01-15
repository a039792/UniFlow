import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardContent,
  IonInput,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { checkmarkCircleOutline } from 'ionicons/icons';
import { useLocation, useHistory } from 'react-router-dom';
import styled from 'styled-components';
import { finalizarRegisto } from '../api/auth';


const StyledContent = styled(IonContent)`
  --background: #f4f5f8;

  display: flex;
  justify-content: center;
  align-items: center;

  &::part(scroll) {
    padding-top: 50px;
    padding-bottom: 50px;
    width: 100%;
  }
`;

const StyledCard = styled(IonCard)`
  width: 95%;
  max-width: 450px;
  margin: 0 auto;
  padding: 10px;

  h2 {
    text-align: center;
    color: var(--ion-color-primary, #3880ff);
    margin-bottom: 20px;
  }
`;


const RegistoPage: React.FC = () => {
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [email, setEmail] = useState('');
  const [numeroEstudante, setNumeroEstudante] = useState('');

  const location = useLocation();
  const history = useHistory();

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const nome = query.get('nome');
    const emailG = query.get('email');

    if (nome) setNomeCompleto(nome);
    if (emailG) setEmail(emailG);
  }, [location]);



  const handleFinalizarRegistro = async () => {
  if (!numeroEstudante.trim()) {
    alert('Por favor, preencha o número de estudante.');
    return;
  }

  try {
    const res = await finalizarRegisto({
      nomeCompleto,
      email,
      numeroEstudante,
    });

    // GUARDA o que vem do backend (inclui idEstudante)
    localStorage.setItem('uniflowUser', JSON.stringify(res));

    history.push('/dashboard');
  } catch (err) {
    console.error('Erro ao finalizar registo:', err);
    alert('Erro ao gravar no servidor. Ver consola/Network.');
  }
};
  return (
    <IonPage>
      <StyledContent fullscreen>
        <StyledCard>
          <IonCardContent>
            <h2>Finalizar Registo</h2>
            <p style={{ textAlign: 'center', marginBottom: '20px' }}>
              O Google autenticou a sua identidade. Por favor, complete o seu
              perfil de estudante.
            </p>
            <IonInput
              label="Nome Completo"
              value={nomeCompleto}
              readonly={true}
              labelPlacement="floating"
              fill="outline"
              style={{ marginBottom: '15px' }}
            />
            <IonInput
              label="E-mail"
              value={email}
              readonly={true}
              labelPlacement="floating"
              fill="outline"
              style={{ marginBottom: '15px' }}
            />
            <IonInput
              label="Número de Estudante"
              value={numeroEstudante}
              onIonChange={(e) =>
                setNumeroEstudante(e.detail.value ?? '')
              }
              labelPlacement="floating"
              fill="solid"
              required
              type="number"
              placeholder="Insira o seu número de estudante"
              style={{ marginBottom: '20px' }}
            />
            <IonButton expand="block" onClick={handleFinalizarRegistro}>
                <IonIcon slot="start" icon={checkmarkCircleOutline} />
                Concluir Registo
            </IonButton>
          </IonCardContent>
        </StyledCard>
      </StyledContent>
    </IonPage>
  );
};

export default RegistoPage;
