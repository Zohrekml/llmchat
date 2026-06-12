import {
    ONBOARDING_EDUCATION_OPTIONS,
    ONBOARDING_FIELD_OPTIONS,
    ONBOARDING_GOAL_OPTIONS,
    OnboardingProfile,
} from '@repo/shared/onboarding';
import { Button, cn, Dialog, DialogContent, Flex } from '@repo/ui';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Logo } from '../logo';

type OnboardingStepKey = keyof OnboardingProfile;

type OnboardingStep = {
    key: OnboardingStepKey;
    question: string;
    options: readonly string[];
};

const ONBOARDING_STEPS: OnboardingStep[] = [
    {
        key: 'educationLevel',
        question: 'مقطع تحصیلی فعلیت چیه؟',
        options: ONBOARDING_EDUCATION_OPTIONS,
    },
    {
        key: 'fieldOfInterest',
        question: 'بیشتر به کدوم حوزه علاقه داری؟',
        options: ONBOARDING_FIELD_OPTIONS,
    },
    {
        key: 'careerGoal',
        question: 'هدفت از این گفتگو چیه؟',
        options: ONBOARDING_GOAL_OPTIONS,
    },
];

export const OnboardingFlow = ({
    onAnswered,
    onSkip,
}: {
    onAnswered: (profile: OnboardingProfile) => void;
    onSkip: () => void;
}) => {
    const [answers, setAnswers] = useState<Partial<OnboardingProfile>>({});
    const step = Object.keys(answers).length;
    const isDone = step >= ONBOARDING_STEPS.length;
    const currentStep = ONBOARDING_STEPS[step];

    const handleSelect = (key: OnboardingStepKey, value: string) => {
        const nextAnswers = { ...answers, [key]: value };
        setAnswers(nextAnswers);

        if (Object.keys(nextAnswers).length >= ONBOARDING_STEPS.length) {
            onAnswered(nextAnswers as OnboardingProfile);
        }
    };

    if (isDone || !currentStep) {
        return null;
    }

    return (
        <Dialog open onOpenChange={open => !open && onSkip()}>
            <DialogContent
                ariaTitle="آشنایی بیشتر"
                className="flex max-w-md flex-col gap-0 overflow-hidden p-0"
            >
                <div className="flex flex-col gap-6 p-6">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <Logo className="text-brand size-6" />
                        <h2 className="font-vazirmatn text-lg font-semibold">
                            بیا یه‌کم بیشتر آشنا بشیم
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            با چند سؤال کوتاه، راهنمایی‌ها رو دقیق‌تر و شخصی‌تر برات انتخاب می‌کنم.
                        </p>
                    </div>

                    <Flex items="center" justify="center" gap="xs">
                        {ONBOARDING_STEPS.map((onboardingStep, index) => (
                            <div
                                key={onboardingStep.key}
                                className={cn(
                                    'h-1.5 rounded-full transition-all duration-300',
                                    index === step
                                        ? 'bg-brand w-6'
                                        : index < step
                                          ? 'bg-brand/40 w-4'
                                          : 'bg-tertiary w-4'
                                )}
                            />
                        ))}
                    </Flex>

                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={currentStep.key}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="flex flex-col gap-4"
                        >
                            <p className="text-foreground text-center text-sm font-medium">
                                {currentStep.question}
                            </p>

                            <motion.div
                                variants={{
                                    show: { transition: { staggerChildren: 0.05 } },
                                }}
                                initial="hidden"
                                animate="show"
                                className="flex w-full flex-row flex-wrap justify-center gap-2"
                            >
                                {currentStep.options.map(option => (
                                    <motion.div
                                        key={option}
                                        variants={{
                                            hidden: { opacity: 0, y: 8 },
                                            show: { opacity: 1, y: 0 },
                                        }}
                                    >
                                        <Button
                                            variant="bordered"
                                            rounded="full"
                                            size="sm"
                                            className="hover:text-brand hover:border-brand"
                                            onClick={() => handleSelect(currentStep.key, option)}
                                        >
                                            {option}
                                        </Button>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>

                    {step === 0 && (
                        <button
                            type="button"
                            onClick={onSkip}
                            className="text-muted-foreground/70 hover:text-muted-foreground self-center text-xs underline-offset-2 hover:underline"
                        >
                            فعلاً رد کن، می‌خوام مستقیم شروع کنم
                        </button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
