import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-investment-tips',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './investment-tips.html',
  styleUrl: './investment-tips.css'
})
export class InvestmentTipsComponent implements OnInit, OnDestroy {
  
  tips = [
    { icon: '🥇', title: 'أسعار الذهب اليومية', description: 'تابع أسعار جميع العيارات محدثة يومياً في السوق العُماني.', link: '#prices', buttonText: 'تصفح الأسعار' },
    { icon: '🧮', title: 'احسب قيمة ذهبك', description: 'استخدم حاسبة الذهب الذكية لمعرفة قيمة ما تملكه من ذهب.', link: '#calculator', buttonText: 'جرب الحاسبة' },
    { icon: '📊', title: 'تتبع الأسعار', description: 'شاهد تغيرات أسعار الذهب خلال آخر 30 يوم برسم بياني تفاعلي.', link: '#trend', buttonText: 'عرض الرسم' },
    { icon: '💎', title: 'استثمر بذكاء', description: 'الذهب ملاذ آمن وحفظ للقيمة على المدى الطويل. ابدأ استثمارك.', link: '#history', buttonText: 'السجل الكامل' }
  ];

  messages = [
    { icon: '🛡️', title: 'حماية القوة الشرائية ضد التضخم', text: 'بينما تفقد العملات الورقية قيمتها بمرور الوقت بسبب التضخم، يتكيف الذهب تاريخياً مع ارتفاع الأسعار ويحافظ على قيمته الحقيقية.' },
    { icon: '🏰', title: 'الملاذ الآمن (Safe Haven)', text: 'يزدهر الذهب وتحتفظ قيمته بالصلابة في فترات الأزمات الجيوسياسية، الحروب، والركود الاقتصادي، حيث يلجأ إليه المستثمرون لحماية رؤوس أموالهم.' },
    { icon: '⚖️', title: 'تنويع المحفظة وتقليل المخاطر', text: 'يمتلك الذهب ارتباطاً ضعيفاً أو عكسياً مع حركة أسواق الأسهم، مما يجعل تخصيص جزء منه (عادةً بين 5% إلى 15%) وسيلة حماية متوازنة للمحفظة.' },
    { icon: '💧', title: 'سيولة عالية وقبول عالمي', text: 'الذهب مقبول قيمته في كل دول العالم، ويمكن تحويل السبائك والجنيهات الذهبية إلى نقد بسهولة وفي أي وقت.' },
    { icon: '💎', title: 'أصل مادي خالي من مخاطر الائتمان', text: 'على عكس الأسهم أو السندات التي تعتمد على أداء شركة أو حكومة، يمثل الذهب ملكية ذاتية حقيقية لا تتأثر بإفلاس أي مؤسسة.' }
  ];

  currentIndex = 0;
  currentMessage = this.messages[0];
  private intervalId: any;

  ngOnInit() {
    this.intervalId = setInterval(() => { this.nextMessage(); }, 120000);
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  nextMessage() {
    this.currentIndex = (this.currentIndex + 1) % this.messages.length;
    this.currentMessage = this.messages[this.currentIndex];
    this.resetTimer();
  }

  prevMessage() {
    this.currentIndex = (this.currentIndex - 1 + this.messages.length) % this.messages.length;
    this.currentMessage = this.messages[this.currentIndex];
    this.resetTimer();
  }

  goToMessage(index: number) {
    this.currentIndex = index;
    this.currentMessage = this.messages[index];
    this.resetTimer();
  }

  private resetTimer() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => { this.nextMessage(); }, 120000);
  }
}