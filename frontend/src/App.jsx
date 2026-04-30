import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { useDispatch } from "react-redux";
import store from "./store";
import { fetchInteractions, fetchHCPs } from "./store/interactionSlice";
import Header from "./components/Header";
import LogInteractionForm from "./components/LogInteractionForm";
import ChatInterface from "./components/ChatInterface";
import InteractionHistory from "./components/InteractionHistory";
import HCPProfile from "./components/HCPProfile";

function AppContent() {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("form");

  useEffect(() => {
    dispatch(fetchInteractions());
    dispatch(fetchHCPs());
  }, [dispatch]);

  return (
    <div className="app">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="main">
        <div className="layout">
          {/* Left: Main content */}
          <div className="layout__main">
            {activeTab === "form" ? (
              <LogInteractionForm />
            ) : (
              <ChatInterface />
            )}
            <InteractionHistory />
          </div>

          {/* Right: Sidebar */}
          <aside className="layout__sidebar">
            <HCPProfile />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
