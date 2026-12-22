 

import { ContactRound, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Header = () => {
    return (
        <header className="h-20 bg-card border-b border-border">
            <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">

                {/* Logo e nome applicazione */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center size-10 rounded-xl bg-primary text-primary-foreground">
                        <ContactRound size={23} />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-lg font-semibold tracking-tight">
                            AddressBook
                        </span>
                        <span className="text-xs text-muted-foreground">
                            La tua rubrica personale
                        </span>
                    </div>
                </div>

                {/* Azioni */}
                <Button variant="ghost" size="icon">
                    <Sun className="size-5" />
                </Button>

            </div>
        </header>
    );
};  