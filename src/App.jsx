import React, { useEffect, useState } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";

const App = () =>  {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-lg font-semibold text-slate-700">Loading SpendWise...</div>
      </div>
    );
  }

  return user ? (
    <Dashboard user={user} onLogout={() => signOut(auth)} />
  ) : (
    <AuthPage />
  );
}

export default App;