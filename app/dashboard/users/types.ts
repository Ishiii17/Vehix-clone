export type UserRole = 'Client' | 'Staff' | 'Admin';
export type FilterTab = 'All' | 'Clients' | 'Staffs' | 'Admin';

export interface User {
    id: string;
    name: string;
    email: string;
    contactNumber: string;
    role: UserRole;
    createdOn: string;
    status?: 'active' | 'inactive';
}

export interface UserFormData {
    name: string;
    email: string;
    contactNumber: string;
    role: UserRole;
    password?: string;
}
