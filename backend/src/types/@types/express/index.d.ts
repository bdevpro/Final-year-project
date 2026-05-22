import { UserRole } from "../../../shared/constants/roles";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role: UserRole;
            };
        }
    }
}

export {};
