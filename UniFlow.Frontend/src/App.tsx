import React from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';

import LoginPage from './pages/Login';
import RegistoPage from './pages/Registo';
import DashboardPage from './pages/Dashboard';
import EventoPage from './pages/Evento';
import DisciplinaPage from './pages/Disciplina';
import CategoriaPage from './pages/Categoria';

import MenuLateral from './components/MenuLateral';





import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/display.css';

import './theme/variables.css';

setupIonicReact();


const App: React.FC = () => {
  return (
    <IonApp>
      <IonReactRouter>
        <MenuLateral/>
        <IonRouterOutlet id="main-content">
          <Switch>
            <Route exact path="/" component={LoginPage} />
            <Route exact path="/login-google" component={LoginPage} />
            <Route exact path="/registo" component={RegistoPage} />
            <Route exact path="/dashboard" component={DashboardPage} />
            <Route exact path="/evento" component={EventoPage} />
            <Route exact path="/disciplina" component={DisciplinaPage} />
            <Route exact path="/categoria" component={CategoriaPage} />
            <Route render={() => <Redirect to="/" />} />
          </Switch>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
