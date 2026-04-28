import { ROUTES } from '@/constants';
import { redirect } from 'next/navigation';

export default function OnboardingPage() {
  redirect(ROUTES.LOGIN);
}
