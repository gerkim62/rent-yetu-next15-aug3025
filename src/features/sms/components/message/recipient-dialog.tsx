import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Phone, User } from "lucide-react";

interface Recipient {
    id: number;
    name: string;
    phone: string;
}

interface RecipientDialogProps {
    recipient: Recipient;
    children: React.ReactNode;
}

export function RecipientDialog({ recipient, children }: RecipientDialogProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <User className="w-5 h-5" />
                        Recipient Details
                    </DialogTitle>
                    <DialogDescription>
                        Information about the message recipient.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-sm">
                            <User className="w-4 h-4 mr-2" />
                            {recipient.name}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="text-sm">
                            <Phone className="w-4 h-4 mr-2" />
                            {recipient.phone}
                        </Badge>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
