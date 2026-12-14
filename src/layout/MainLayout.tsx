import { Header } from "../components/layout/Header";
import { Outlet } from "react-router-dom";

export const MainLayout = () => {
    return (
        <div className="min-h-screen flex flex-col bg-orange-200">
            <Header />

            <main className="flex-1 mx-50 bg-white">
                <Outlet />
            </main>
        </div>
    );
};