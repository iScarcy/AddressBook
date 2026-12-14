import { Link, Route, Routes } from "react-router-dom";
import { MainLayout } from "./layout/MainLayout";
import UsersTable from "./components/Users/page";

function App() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route index element={<UsersTable />} />
                <Route
                    path="*"
                    element={
                        <section className="p-8 text-center">
                            <h1 className="text-2xl font-semibold">Pagina non trovata</h1>
                            <p className="mt-2">L'indirizzo richiesto non esiste.</p>
                            <Link className="mt-4 inline-block underline" to="/">
                                Torna alla rubrica
                            </Link>
                        </section>
                    }
                />
            </Route>
        </Routes>
    );
}

export default App;
