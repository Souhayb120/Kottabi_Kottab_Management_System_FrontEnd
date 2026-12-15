import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useTranslation } from "react-i18next";
import "react-toastify/dist/ReactToastify.css";
import AppLayout from "./components/AppLayout";
import Protected from "./components/Protected";

// Each screen is its own chunk: the landing page does not download the admin screens.
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Eleves = lazy(() => import("./pages/Eleves"));
const EleveDetails = lazy(() => import("./pages/EleveDetails"));
const Enseignants = lazy(() => import("./pages/Enseignants"));
const EnseignantDetails = lazy(() => import("./pages/EnseignantDetails"));
const Presence = lazy(() => import("./pages/Presence"));
const Appel = lazy(() => import("./pages/Appel"));
const Progression = lazy(() => import("./pages/Progression"));
const Concours = lazy(() => import("./pages/Concours"));
const Participations = lazy(() => import("./pages/Participations"));
const Rapport = lazy(() => import("./pages/Rapport"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));

const ADMIN = ["ADMIN"];
const STAFF = ["ADMIN", "ENSEIGNANT"];

export default function App() {
  const { i18n } = useTranslation();

  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          <Route element={<Protected />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/change-password" element={<ChangePassword />} />

              <Route element={<Protected roles={ADMIN} />}>
                <Route path="/eleve" element={<Eleves />} />
                <Route path="/enseignant" element={<Enseignants />} />
                <Route path="/competitions" element={<Concours />} />
              </Route>

              <Route element={<Protected roles={["ADMIN", "ELEVE"]} />}>
                <Route path="/eleve/details/:username" element={<EleveDetails />} />
              </Route>

              <Route element={<Protected roles={STAFF} />}>
                <Route path="/enseignant/details/:username" element={<EnseignantDetails />} />
                <Route path="/presence" element={<Presence />} />
                <Route path="/presence/appel" element={<Appel />} />
                <Route path="/progress" element={<Progression />} />
                <Route path="/participation" element={<Participations />} />
                <Route path="/reports" element={<Rapport />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      <ToastContainer
        position={i18n.language === "ar" ? "top-left" : "top-right"}
        autoClose={2500}
        newestOnTop
        closeOnClick
        rtl={i18n.language === "ar"}
        limit={3}
      />
    </>
  );
}
