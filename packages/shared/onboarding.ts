import { z } from 'zod';

export const ONBOARDING_EDUCATION_OPTIONS = [
    'دانشجو',
    'کارآموز',
    'Junior',
    'Mid-level',
    'Senior',
    'در حال تغییر مسیر',
] as const;


export const ONBOARDING_FIELD_OPTIONS = [
    'توسعه‌ی فرانت‌اند',
    'توسعه‌ی بک‌اند',
    'موبایل (iOS/Android)',
    'علوم داده و هوش مصنوعی',
    'DevOps',
    'امنیت سایبری',
    'طراحی محصول (UI/UX)',
    'مدیریت محصول',
    'سایر',
] as const;


export const ONBOARDING_GOAL_OPTIONS = [
    'پیدا کردن اولین شغل یا کارآموزی',
    'تغییر مسیر یا یادگیری حوزه‌ی جدید',
    'ارتقا و پیشرفت شغلی',
    'ساختن یا بهبود رزومه و پورتفولیو',
    'آماده‌شدن برای مصاحبه',
] as const;

export const onboardingProfileSchema = z.object({
    educationLevel: z.string().min(1),
    fieldOfInterest: z.string().min(1),
    careerGoal: z.string().min(1),
});

export type OnboardingProfile = z.infer<typeof onboardingProfileSchema>;

export const onboardingKvKey = (identifier: string) => `onboarding:${identifier}`;
