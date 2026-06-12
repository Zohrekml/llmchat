import { z } from 'zod';

export const ONBOARDING_EDUCATION_OPTIONS = [
    'دیپلم',
    'کاردانی',
    'کارشناسی',
    'کارشناسی ارشد',
    'دکتری',
] as const;

export const ONBOARDING_FIELD_OPTIONS = [
    'برنامه‌نویسی و توسعه نرم‌افزار',
    'علوم داده و هوش مصنوعی',
    'طراحی UI/UX',
    'شبکه و امنیت',
    'مدیریت محصول',
    'سایر',
] as const;

export const ONBOARDING_GOAL_OPTIONS = [
    'پیدا کردن اولین شغل',
    'تغییر مسیر شغلی',
    'ارتقا و پیشرفت شغلی',
    'آماده شدن برای مصاحبه استخدامی',
    'یادگیری مهارت جدید',
] as const;

export const onboardingProfileSchema = z.object({
    educationLevel: z.string().min(1),
    fieldOfInterest: z.string().min(1),
    careerGoal: z.string().min(1),
});

export type OnboardingProfile = z.infer<typeof onboardingProfileSchema>;

export const onboardingKvKey = (identifier: string) => `onboarding:${identifier}`;
