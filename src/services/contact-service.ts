import { ApiHandler } from '@/lib/axios';

export type ContactPayload = {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
};

export type ContactResponse = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
  subject: string;
  message: string;
  createdAt: string;
  updatedAt: string;
};

export const ContactService = {
  async create(payload: ContactPayload): Promise<ContactResponse> {
    return ApiHandler.post<ContactResponse>('/contact', payload);
  },
};
