import { Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from './pages/Home';
import Settings from './pages/Settings';
import About from './pages/About';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import OfflineIndicator from './components/OfflineIndicator';
import { InAppNotifications } from './components/InAppNotifications';
import { AuthProvider } from './contexts/AuthContext';
import { useEffect } from 'react';
import { useTheme } from './hooks/useTheme';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';

setupIonicReact();

function App() {
  const [theme] = useTheme();
  useEffect(() => { /* theme sync */ }, [theme]);

  useEffect(() => {
    const guardId = 'a11y-focus-guard';
    let guard = document.getElementById(guardId) as HTMLElement | null;
    if (!guard) {
      guard = document.createElement('div');
      guard.id = guardId;
      guard.tabIndex = -1;
      guard.style.position = 'absolute';
      guard.style.width = '1px';
      guard.style.height = '1px';
      guard.style.left = '-10000px';
      guard.style.overflow = 'hidden';
      document.body.appendChild(guard);
    }
    type PossiblyInert = { inert?: boolean };
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type !== 'attributes') continue;
        const target = m.target as HTMLElement | null;
        if (!target || m.attributeName !== 'aria-hidden') continue;
        const hidden = target.getAttribute('aria-hidden');
        if (hidden === 'true') {
          const active = document.activeElement as HTMLElement | null;
          if (active && target.contains(active)) {
            try { active.blur?.(); } catch {}
            try { guard?.focus(); } catch {}
            try {
              const inertTarget = target as unknown as PossiblyInert;
              if (inertTarget.inert !== undefined) inertTarget.inert = true;
            } catch {}
          }
        } else {
          try {
            const inertTarget = target as unknown as PossiblyInert;
            if (inertTarget.inert !== undefined && target.getAttribute('aria-hidden') !== 'true') {
              inertTarget.inert = false;
            }
          } catch {}
        }
      }
    });
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['aria-hidden'] });
    return () => observer.disconnect();
  }, []);

  return (
    <IonApp>
      <AuthProvider>
        <OfflineIndicator />
        <InAppNotifications />
        <IonReactRouter>
          <IonRouterOutlet>
            <Route exact path="/" component={Home} />
            <Route path="/settings" component={Settings} />
            <Route path="/about" component={About} />
            <Route path="/login" component={Login} />
            <Route path="/signup" component={SignUp} />
            <Route path="/forgot-password" component={ForgotPassword} />
          </IonRouterOutlet>
        </IonReactRouter>
      </AuthProvider>
    </IonApp>
  );
}
export default App;
