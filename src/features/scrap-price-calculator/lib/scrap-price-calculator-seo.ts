import { config } from '@/config';
import { ROUTES } from '@/constants';
import { absoluteUrl } from '@/lib/seo/site-base-url';
import type { Metadata } from 'next';

const CALCULATOR_IMAGE_PATH = '/images/calculateImag.png';

const PAGE_TITLE = 'محاسبه قیمت ضایعات';
const PAGE_DESCRIPTION =
  'ماشین‌حساب آنلاین قیمت ضایعات: نوع ماده، وزن، استان و شهر را وارد کنید و در چند ثانیه ارزش تقریبی بار خود را بر اساس نرخ‌های روز بازار ببینید.';

const FAQ_ITEMS = [
  {
    question: 'محاسبه‌گر قیمت ضایعات چگونه کار می‌کند؟',
    answer:
      'پس از انتخاب نوع ضایعات، واحد و مقدار وزن و موقعیت جغرافیایی، سیستم بر اساس جدول قیمت‌های به‌روز «ضایعات بار» یک تخمین تقریبی به تومان نمایش می‌دهد.',
  },
  {
    question: 'آیا قیمت نمایش‌داده‌شده قطعی است؟',
    answer:
      'خیر. این مقدار یک برآورد اولیه است. قیمت نهایی به عواملی مانند کیفیت، آلودگی، حمل‌ونقل و توافق مستقیم با خریدار بستگی دارد.',
  },
  {
    question: 'قیمت‌ها هر چند وقت یک‌بار به‌روز می‌شوند؟',
    answer:
      'داده‌های قیمت از جدول عمومی قیمت‌های ضایعات بار دریافت می‌شوند و به‌صورت دوره‌ای به‌روزرسانی می‌گردند.',
  },
] as const;

export function buildScrapPriceCalculatorMetadata(siteUrl: string): Metadata {
  const canonical = siteUrl
    ? absoluteUrl(siteUrl, ROUTES.SCRAP_PRICE_CALCULATOR)
    : ROUTES.SCRAP_PRICE_CALCULATOR;
  const ogImage = siteUrl ? absoluteUrl(siteUrl, CALCULATOR_IMAGE_PATH) : CALCULATOR_IMAGE_PATH;

  return {
    title: `${PAGE_TITLE} | ${config.app.name.fa}`,
    description: PAGE_DESCRIPTION,
    keywords: [
      'محاسبه قیمت ضایعات',
      'ماشین حساب ضایعات',
      'قیمت ضایعات امروز',
      'ارزش ضایعات',
      'قیمت مس ضایعاتی',
      'قیمت آهن قراضه',
      config.app.name.fa,
    ].join('، '),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'fa_IR',
      siteName: config.app.name.fa,
      url: canonical,
      title: `${PAGE_TITLE} | ${config.app.name.fa}`,
      description: PAGE_DESCRIPTION,
      images: [{ url: ogImage, alt: PAGE_TITLE, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${PAGE_TITLE} | ${config.app.name.fa}`,
      description: PAGE_DESCRIPTION,
      images: [ogImage],
    },
  };
}

export function buildScrapPriceCalculatorJsonLd(
  pageUrl: string,
  siteUrl: string
): Record<string, unknown> {
  const origin = siteUrl.replace(/\/$/, '');
  const imageUrl = absoluteUrl(origin, CALCULATOR_IMAGE_PATH);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        inLanguage: 'fa-IR',
        isPartOf: {
          '@type': 'WebSite',
          name: config.app.name.fa,
          url: `${origin}${ROUTES.HOME}`,
        },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: imageUrl,
        },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'خانه',
              item: `${origin}${ROUTES.HOME}`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: PAGE_TITLE,
              item: pageUrl,
            },
          ],
        },
        mainEntity: {
          '@id': `${pageUrl}#calculator`,
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${pageUrl}#calculator`,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        url: pageUrl,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'IRR',
        },
        featureList: [
          'تخمین قیمت ضایعات بر اساس نوع ماده',
          'انتخاب واحد وزن (کیلوگرم و تن)',
          'فیلتر بر اساس استان و شهر',
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export { FAQ_ITEMS as SCRAP_PRICE_CALCULATOR_FAQ };
