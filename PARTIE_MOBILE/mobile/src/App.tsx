import { Redirect, Route } from "react-router-dom";
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { carSport, warning, logIn, notifications, card } from "ionicons/icons";
import Login from "./pages/Login";
import AddCar from "./pages/AddCar";
import AddIssue from "./pages/AddIssue";
import Payment from "./pages/Payment";
import { LocalNotifications } from "@capacitor/local-notifications";


/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/**
 * Ionic Dark Mode
 */
import "@ionic/react/css/palettes/dark.system.css";

/* Theme variables */
import "./theme/variables.css";

setupIonicReact();

const showTestNotification = async () => {
  try {
    // Check/Request permission
    const permission = await LocalNotifications.checkPermissions();
    
    if (permission.display !== 'granted') {
      const request = await LocalNotifications.requestPermissions();
      if (request.display !== 'granted') {
        console.warn("User denied notification permissions");
        return;
      }
    }

    // Schedule a notification for immediate delivery (or 1 second later)
    await LocalNotifications.schedule({
      notifications: [
        {
          title: "Notification de test",
          body: "Ceci est une notification de test!",
          id: 1,
          schedule: { at: new Date(Date.now() + 1000) }, // 1 second delay
          sound: 'default'
        },
      ],
    });
    console.log("Notification scheduled");
  } catch (error) {
    console.error("Error showing notification", error);
  }
};


const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/login">
          <Login />
        </Route>
        <Route path="/tabs">
          <IonTabs>
            <IonRouterOutlet>
              <Route exact path="/tabs/add-car">
                <AddCar />
              </Route>
              <Route exact path="/tabs/add-issue">
                <AddIssue />
              </Route>
              <Route exact path="/tabs/payment">
                <Payment />
              </Route>
              <Route exact path="/tabs">
                <Redirect to="/tabs/add-car" />
              </Route>
            </IonRouterOutlet>
            <IonTabBar slot="bottom">
              <IonTabButton tab="add-car" href="/tabs/add-car">
                <IonIcon aria-hidden="true" icon={carSport} />
                <IonLabel>Ajout Voiture</IonLabel>
              </IonTabButton>
              <IonTabButton tab="add-issue" href="/tabs/add-issue">
                <IonIcon aria-hidden="true" icon={warning} />
                <IonLabel>Signalement</IonLabel>
              </IonTabButton>
              <IonTabButton tab="payment" href="/tabs/payment">
                <IonIcon aria-hidden="true" icon={card} />
                <IonLabel>Paiement</IonLabel>
              </IonTabButton>
              <IonTabButton
                tab="notifications"
                onClick={() => showTestNotification()}
              >
                <IonIcon aria-hidden="true" icon={notifications} />
                <IonLabel>Test Notif</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        </Route>
        <Route exact path="/">
          <Redirect to="/login" />
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
