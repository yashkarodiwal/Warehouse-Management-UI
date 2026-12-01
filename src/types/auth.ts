
export interface User {
    id: number;
    username: string;
    email: string;
    role: "ADMIN" | "AUDITOR" | "TECHNICIAN";
}

export interface LoginResponse {
    access: string;
    refresh: string;
    user: User;
}