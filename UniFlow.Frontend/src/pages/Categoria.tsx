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
  listarCategorias,
  criarCategoria,
  atualizarCategoria,
  apagarCategoria,
  type CategoriaDto,
} from '../api/categorias';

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

const CategoriasPage: React.FC = () => {
  const [lista, setLista] = useState<CategoriaDto[]>([]);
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
      const dados = await listarCategorias();
      setLista(dados);
    } catch (e: unknown) {
      console.error(e);
      showToast('Erro ao carregar categorias.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  },[]);

  async function handleCriar() {
    const nome = novoNome.trim();
    if (!nome) return showToast('Escreve o nome da categoria.');

    try {
      await criarCategoria(nome);
      setNovoNome('');
      showToast('Categoria criada.');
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
      await atualizarCategoria(id, nome);
      setEditId(null);
      setEditNome('');
      showToast('Categoria atualizada.');
      await carregar();
    } catch (e: unknown) {
      console.error(e);
      showToast('Erro ao atualizar (pode já existir com esse nome).');
    }
  }

  async function handleApagar(id: number) {
    try {
      await apagarCategoria(id);
      showToast('Categoria apagada.');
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
            <Title>Categorias</Title>
            <IonButton fill="outline" onClick={carregar}>
              <IonIcon slot="start" icon={refreshOutline} />
              Recarregar
            </IonButton>
          </Row>

          {/* Criar */}
          <Card>
            <Small>Criar nova categoria</Small>
            <Row style={{ marginTop: 10 }}>
              <Input
                value={novoNome}
                placeholder="Ex.: Trabalhos, Exames..."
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
                {lista.map((c) => (
                  <IonItem
                    key={c.categoriaId}
                    style={{
                      '--background': '#1e1e1e',
                      '--color': '#ffffff',
                      marginBottom: '8px',
                      borderRadius: '12px',
                    }}
                  >
                    <IonLabel>
                      {editId === c.categoriaId ? (
                        <div>
                          <Input
                            value={editNome}
                            onIonChange={(e) => setEditNome(e.detail.value ?? '')}
                            placeholder="Novo nome"
                          />
                          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                            <IonButton size="small" onClick={() => handleGuardarEdicao(c.categoriaId)}>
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
                          <div style={{ fontWeight: 800 }}>{c.nomeCategoria}</div>
                          <Small>{c.totalEventos} evento(s)</Small>
                        </div>
                      )}
                    </IonLabel>

                    {editId !== c.categoriaId && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <IonButton
                          size="small"
                          fill="outline"
                          onClick={() => {
                            setEditId(c.categoriaId);
                            setEditNome(c.nomeCategoria);
                          }}
                        >
                          <IonIcon slot="icon-only" icon={createOutline} />
                        </IonButton>

                        <IonButton
                          size="small"
                          color="danger"
                          onClick={() => handleApagar(c.categoriaId)}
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

export default CategoriasPage;
