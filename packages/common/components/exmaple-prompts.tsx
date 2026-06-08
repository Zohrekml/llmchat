import { useChatStore } from '@repo/common/store';
import { Button } from '@repo/ui';
import {
    IconBook,
    IconBulb,
    IconChartBar,
    IconPencil,
    IconQuestionMark,
} from '@tabler/icons-react';
import { Editor } from '@tiptap/react';

export const examplePrompts = {
    howTo: [
        'چطور یک باغچه سبزیجات پایدار برای فضاهای کوچک طراحی کنیم؟',
        'چطور برای اولین سفر بین‌المللی خود آماده شویم؟',
        'چطور یک بودجه شخصی بسازیم که واقعاً کارساز باشد؟',
        'چطور مهارت‌های سخنرانی در جمع را برای محیط‌های حرفه‌ای بهبود دهیم؟',
    ],

    explainConcepts: [
        'فناوری بلاک‌چین را به زبان ساده توضیح بده.',
        'محاسبات کوانتومی چیست و چه تفاوتی با محاسبات سنتی دارد؟',
        'مفهوم هوش هیجانی و اهمیت آن را توضیح بده.',
        'فناوری جذب کربن چگونه به مقابله با تغییرات اقلیمی کمک می‌کند؟',
    ],

    creative: [
        'یک داستان کوتاه درباره یک برخورد تصادفی که زندگی کسی را تغییر می‌دهد بنویس.',
        'یک دستور پخت برای ترکیب غذاهای ایتالیایی و ژاپنی طراحی کن.',
        'یک شهر پایدار خیالی برای آینده طراحی کن.',
        'یک پروفایل شخصیتی برای قهرمان یک رمان علمی-تخیلی بساز.',
    ],

    advice: [
        'بهترین روش برای مذاکره بر سر افزایش حقوق چیست؟',
        'یک دونده مبتدی چگونه باید برای ماراتن آماده شود؟',
        'چه راهکارهایی به مدیریت تعادل کار و زندگی در دورکاری کمک می‌کند؟',
        'هنگام نگهداری از یک حیوان خانگی برای اولین بار باید به چه نکاتی توجه کرد؟',
    ],

    analysis: [
        'تأثیر بالقوه هوش مصنوعی بر مراقبت‌های بهداشتی را تحلیل کن.',
        'رویکردهای مختلف مقابله با تغییرات اقلیمی را مقایسه کن.',
        'مزایا و معایب منابع مختلف انرژی تجدیدپذیر را بررسی کن.',
        'تحلیل کن که شبکه‌های اجتماعی چگونه ارتباطات را در دهه گذشته دگرگون کرده‌اند.',
    ],
};

export const getRandomPrompt = (category?: keyof typeof examplePrompts) => {
    if (category && examplePrompts[category]) {
        const prompts = examplePrompts[category];
        return prompts[Math.floor(Math.random() * prompts.length)];
    }

    // If no category specified or invalid category, return a random prompt from any category
    const categories = Object.keys(examplePrompts) as Array<keyof typeof examplePrompts>;
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const prompts = examplePrompts[randomCategory];
    return prompts[Math.floor(Math.random() * prompts.length)];
};

// Map of category to icon component
const categoryIcons = {
    howTo: { name: 'چگونه', icon: IconQuestionMark, color: '!text-yellow-700' },
    explainConcepts: { name: 'توضیح مفاهیم', icon: IconBulb, color: '!text-blue-700' },
    creative: { name: 'خلاقانه', icon: IconPencil, color: '!text-green-700' },
    advice: { name: 'مشاوره', icon: IconBook, color: '!text-purple-700' },
    analysis: { name: 'تحلیل', icon: IconChartBar, color: '!text-red-700' },
};

export const ExamplePrompts = () => {
    const editor: Editor | undefined = useChatStore(state => state.editor);
    const handleCategoryClick = (category: keyof typeof examplePrompts) => {
        console.log('editor', editor);
        if (!editor) return;
        const randomPrompt = getRandomPrompt(category);
        editor.commands.clearContent();
        editor.commands.insertContent(randomPrompt);
    };

    if (!editor) return null;

    return (
        <div className="animate-fade-in mb-8 flex w-full flex-wrap justify-center gap-2 p-6 duration-[1000ms]">
            {Object.entries(categoryIcons).map(([category, value], index) => (
                <Button
                    key={index}
                    variant="bordered"
                    rounded="full"
                    size="sm"
                    onClick={() => handleCategoryClick(category as keyof typeof examplePrompts)}
                >
                    <value.icon size={16} className={'text-muted-foreground/50'} />
                    {value.name}
                </Button>
            ))}
        </div>
    );
};
