import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonInput,
  IonIcon,
  IonToast,
  IonSpinner,
} from '@ionic/react';
import { addOutline, createOutline, trashOutline, refreshOutline } from 'ionicons/icons';
import styled from 'styled-components';
import AppHeader from '../components/AppHeader';

import {
  listarDisciplinas,
  criarDisciplina,
  atualizarDisciplina,
  apagarDisciplina,
  type DisciplinaDto,
} from '../api/disciplinas';

const Wrap = styled.div`
  background: #121212;
  min-height: 100vh;
  padding: 16px;
  color: #e0e0e0;
`;

const Title = styled.h2`
  margin: 0 0 12px 0;
  color: var(--ion-color-primary);
  font-weight: 800;
`;

const Card = styled.div`
  background: #1e1e1e;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 14px;
`;

const Row = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

const Input = styled(IonInput)`
  --background: #101010;
  --color: #ffffff;
  --placeholder-color: #bdbdbd;
  --padding-start: 12px;
  border-radius: 10px;
`;

const Small = styled.div`
  font-size: 0.85rem;
  color: #bdbdbd;
`;

const DisciplinasPage: React.FC = () => {
  const [lista, setLista] = useState<DisciplinaDto[]>([]);
  const [novoNome, setNovoNome] = useState('');
  const [loading, setLoading] = useState(true);

  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [editId, setEditId] = useState<number | null>(null);
  const [editNome, setEditNome] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  async function carregar() {
    try {
      setLoading(true);
      const dados = await listarDisciplinas();
      setLista(dados);
    } catch (e: unknown) {
      console.error(e);
      showToast('Erro ao carregar disciplinas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  },[]);

  async function handleCriar() {
    const nome = novoNome.trim();
    if (!nome) return showToast('Escreve o nome da disciplina.');

    try {
      await criarDisciplina(nome);
      setNovoNome('');
      showToast('Disciplina criada.');
      await carregar();
    } catch (e: unknown) {
      console.error(e);
      showToast('Não foi possível criar (pode já existir).');
    }
  }

  async function handleGuardarEdicao(id: number) {
    const nome = editNome.trim();
    if (!nome) return showToast('Nome inválido.');

    try {
      await atualizarDisciplina(id, nome);
      setEditId(null);
      setEditNome('');
      showToast('Disciplina atualizada.');
      await carregar();
    } catch (e: unknown) {
      console.error(e);
      showToast('Erro ao atualizar (pode já existir com esse nome).');
    }
  }

  async function handleApagar(id: number) {
    try {
      await apagarDisciplina(id);
      showToast('Disciplina apagada.');
      await carregar();
    } catch (e: unknown) {
      console.error(e);
      showToast('Não foi possível apagar (pode ter eventos associados).');
    }
  }

  return (
    <IonPage id="main-content">
      <AppHeader showSearchbar />
      <IonContent fullscreen>
        <Wrap>
          <Row style={{ justifyContent: 'space-between' }}>
            <Title>Disciplinas</Title>
            <IonButton fill="outline" onClick={carregar}>
              <IonIcon slot="start" icon={refreshOutline} />
              Recarregar
            </IonButton>
          </Row>

          {/* Criar */}
          <Card>
            <Small>Criar nova disciplina</Small>
            <Row style={{ marginTop: 10 }}>
              <Input
                value={novoNome}
                placeholder="Ex.: Base de Dados"
                onIonChange={(e) => setNovoNome(e.detail.value ?? '')}
              />
              <IonButton onClick={handleCriar}>
                <IonIcon slot="start" icon={addOutline} />
                Criar
              </IonButton>
            </Row>
          </Card>

          {/* Lista */}
          <Card>
            <Small>Lista</Small>

            {loading ? (
              <div style={{ padding: 12 }}>
                <IonSpinner />
              </div>
            ) : (
              <IonList style={{ background: 'transparent' }}>
                {lista.map((d) => (
                  <IonItem
                    key={d.disciplinaId}
                    style={{
                      '--background': '#1e1e1e',
                      '--color': '#ffffff',
                      marginBottom: '8px',
                      borderRadius: '12px',
                    }}
                  >
                    <IonLabel>
                      {editId === d.disciplinaId ? (
                        <div>
                          <Input
                            value={editNome}
                            onIonChange={(e) => setEditNome(e.detail.value ?? '')}
                            placeholder="Novo nome"
                          />
                          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                            <IonButton
                              size="small"
                              onClick={() => handleGuardarEdicao(d.disciplinaId)}
                            >
                              Guardar
                            </IonButton>
                            <IonButton
                              size="small"
                              fill="outline"
                              onClick={() => {
                                setEditId(null);
                                setEditNome('');
                              }}
                            >
                              Cancelar
                            </IonButton>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontWeight: 800 }}>{d.nomeDisciplina}</div>
                          <Small>{d.totalEventos} evento(s)</Small>
                        </div>
                      )}
                    </IonLabel>

                    {editId !== d.disciplinaId && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <IonButton
                          size="small"
                          fill="outline"
                          onClick={() => {
                            setEditId(d.disciplinaId);
                            setEditNome(d.nomeDisciplina);
                          }}
                        >
                          <IonIcon slot="icon-only" icon={createOutline} />
                        </IonButton>

                        <IonButton
                          size="small"
                          color="danger"
                          onClick={() => handleApagar(d.disciplinaId)}
                        >
                          <IonIcon slot="icon-only" icon={trashOutline} />
                        </IonButton>
                      </div>
                    )}
                  </IonItem>
                ))}
              </IonList>
            )}
          </Card>

          <IonToast
            isOpen={toastOpen}
            message={toastMsg}
            duration={1800}
            onDidDismiss={() => setToastOpen(false)}
          />
        </Wrap>
      </IonContent>
    </IonPage>
  );
};

export default DisciplinasPage;