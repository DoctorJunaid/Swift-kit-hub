import React, { useState, useEffect } from 'react';
import { ALL_ROUTES, RouteDefinition } from './config/routesData';
import { CATEGORIES, ToolItem } from './config/categories';
import { INDEXABLE_KEEP_SLUGS } from './config/indexableSlugs';
import {
  recordRecentTool,
  getPinnedToolIds,
  togglePinnedToolId,
  ALL_REGISTRY_TOOLS,
  RegistryTool,
} from './lib/tools-registry';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { BookmarkNudgeToast } from './components/common/BookmarkNudgeToast';
import { OfflineBanner } from './components/common/OfflineBanner';
import { CommandPalette } from './components/common/CommandPalette';
import { Breadcrumbs } from './components/common/Breadcrumbs';
import { AdSlot } from './components/common/AdSlot';
import { ProPreviewModal } from './components/common/ProPreviewModal';
import { UniversalCalculator } from './components/calculator/UniversalCalculator';
import { BentoSeoSection } from './components/calculator/BentoSeoSection';
import { HomePage } from './components/pages/HomePage';
import { CategoryHubPage } from './components/pages/CategoryHubPage';
import { ComingSoonToolPage } from './components/common/ComingSoonToolPage';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { NotFoundPage } from './components/pages/NotFoundPage';
// Dynamic Route-Based Code Splitting: Isolates each tool page into its own on-demand chunk
const ComparePlatformFeesPage = React.lazy(() => import('./components/pages/ComparePlatformFeesPage').then(m => ({ default: m.ComparePlatformFeesPage })));
const ProductMarginCalculatorPage = React.lazy(() => import('./components/pages/ProductMarginCalculatorPage').then(m => ({ default: m.ProductMarginCalculatorPage })));
const MetaAdsProfitCalculatorPage = React.lazy(() => import('./components/pages/MetaAdsProfitCalculatorPage').then(m => ({ default: m.MetaAdsProfitCalculatorPage })));
const CpmCpcCtrCalculatorPage = React.lazy(() => import('./components/pages/CpmCpcCtrCalculatorPage').then(m => ({ default: m.CpmCpcCtrCalculatorPage })));
const BreakEvenCalculatorPage = React.lazy(() => import('./components/pages/BreakEvenCalculatorPage').then(m => ({ default: m.BreakEvenCalculatorPage })));
const RoasCalculatorPage = React.lazy(() => import('./components/pages/RoasCalculatorPage').then(m => ({ default: m.RoasCalculatorPage })));
const CpaCostPerLeadCalculatorPage = React.lazy(() => import('./components/pages/CpaCostPerLeadCalculatorPage').then(m => ({ default: m.CpaCostPerLeadCalculatorPage })));
const AdBudgetConversionForecastPage = React.lazy(() => import('./components/pages/AdBudgetConversionForecastPage').then(m => ({ default: m.AdBudgetConversionForecastPage })));
const TikTokAdsPerformanceCalculatorPage = React.lazy(() => import('./components/pages/TikTokAdsPerformanceCalculatorPage').then(m => ({ default: m.TikTokAdsPerformanceCalculatorPage })));
const LtvCacRatioCalculatorPage = React.lazy(() => import('./components/pages/LtvCacRatioCalculatorPage').then(m => ({ default: m.LtvCacRatioCalculatorPage })));
const AverageOrderValueCalculatorPage = React.lazy(() => import('./components/pages/AverageOrderValueCalculatorPage').then(m => ({ default: m.AverageOrderValueCalculatorPage })));
const PercentageCalculatorPage = React.lazy(() => import('./components/pages/PercentageCalculatorPage').then(m => ({ default: m.PercentageCalculatorPage })));
const DiscountCalculatorPage = React.lazy(() => import('./components/pages/DiscountCalculatorPage').then(m => ({ default: m.DiscountCalculatorPage })));
const AgeCalculatorPage = React.lazy(() => import('./components/pages/AgeCalculatorPage').then(m => ({ default: m.AgeCalculatorPage })));
const DateDifferenceCalculatorPage = React.lazy(() => import('./components/pages/DateDifferenceCalculatorPage').then(m => ({ default: m.DateDifferenceCalculatorPage })));
const UnitConverterPage = React.lazy(() => import('./components/pages/UnitConverterPage').then(m => ({ default: m.UnitConverterPage })));
const TipCalculatorPage = React.lazy(() => import('./components/pages/TipCalculatorPage').then(m => ({ default: m.TipCalculatorPage })));
const CompoundInterestCalculatorPage = React.lazy(() => import('./components/pages/CompoundInterestCalculatorPage').then(m => ({ default: m.CompoundInterestCalculatorPage })));
const SerpPreviewPage = React.lazy(() => import('./components/pages/SerpPreviewPage').then(m => ({ default: m.SerpPreviewPage })));
const OpenGraphPreviewPage = React.lazy(() => import('./components/pages/OpenGraphPreviewPage').then(m => ({ default: m.OpenGraphPreviewPage })));
const MetaTagGeneratorPage = React.lazy(() => import('./components/pages/MetaTagGeneratorPage').then(m => ({ default: m.MetaTagGeneratorPage })));
const SitemapXmlValidatorPage = React.lazy(() => import('./components/pages/SitemapXmlValidatorPage').then(m => ({ default: m.SitemapXmlValidatorPage })));
const RobotsTxtValidatorPage = React.lazy(() => import('./components/pages/RobotsTxtValidatorPage').then(m => ({ default: m.RobotsTxtValidatorPage })));
const MergeSplitPdfPage = React.lazy(() => import('./components/pages/MergeSplitPdfPage').then(m => ({ default: m.MergeSplitPdfPage })));
const CompressPdfPage = React.lazy(() => import('./components/pages/CompressPdfPage').then(m => ({ default: m.CompressPdfPage })));
const RotateReorderPdfPage = React.lazy(() => import('./components/pages/RotateReorderPdfPage').then(m => ({ default: m.RotateReorderPdfPage })));
const ImageToPdfConverterPage = React.lazy(() => import('./components/pages/ImageToPdfConverterPage').then(m => ({ default: m.ImageToPdfConverterPage })));
const PdfToImagesPage = React.lazy(() => import('./components/pages/PdfToImagesPage').then(m => ({ default: m.PdfToImagesPage })));
const ShippingCostFeeCalculatorPage = React.lazy(() => import('./components/pages/ShippingCostFeeCalculatorPage').then(m => ({ default: m.ShippingCostFeeCalculatorPage })));
const DiscountSalePriceCalculatorPage = React.lazy(() => import('./components/pages/DiscountSalePriceCalculatorPage').then(m => ({ default: m.DiscountSalePriceCalculatorPage })));
const ImageCompressorPage = React.lazy(() => import('./components/pages/ImageCompressorPage').then(m => ({ default: m.ImageCompressorPage })));
const SignPdfPage = React.lazy(() => import('./components/pages/SignPdfPage').then(m => ({ default: m.SignPdfPage })));
const SocialMediaResizerPage = React.lazy(() => import('./components/pages/SocialMediaResizerPage').then(m => ({ default: m.SocialMediaResizerPage })));
const QrCodeGeneratorPage = React.lazy(() => import('./components/pages/QrCodeGeneratorPage').then(m => ({ default: m.QrCodeGeneratorPage })));
const WordCounterPage = React.lazy(() => import('./components/pages/WordCounterPage').then(m => ({ default: m.WordCounterPage })));
const JsonFormatterValidatorPage = React.lazy(() => import('./components/pages/JsonFormatterValidatorPage').then(m => ({ default: m.JsonFormatterValidatorPage })));
const PasswordGeneratorPage = React.lazy(() => import('./components/pages/PasswordGeneratorPage').then(m => ({ default: m.PasswordGeneratorPage })));
const Base64EncoderDecoderPage = React.lazy(() => import('./components/pages/Base64EncoderDecoderPage').then(m => ({ default: m.Base64EncoderDecoderPage })));
const UuidGeneratorPage = React.lazy(() => import('./components/pages/UuidGeneratorPage').then(m => ({ default: m.UuidGeneratorPage })));
const UrlEncoderDecoderPage = React.lazy(() => import('./components/pages/UrlEncoderDecoderPage').then(m => ({ default: m.UrlEncoderDecoderPage })));
const ColorCodeConverterPage = React.lazy(() => import('./components/pages/ColorCodeConverterPage').then(m => ({ default: m.ColorCodeConverterPage })));
const JwtDecoderPage = React.lazy(() => import('./components/pages/JwtDecoderPage').then(m => ({ default: m.JwtDecoderPage })));
const TextDiffCheckerPage = React.lazy(() => import('./components/pages/TextDiffCheckerPage').then(m => ({ default: m.TextDiffCheckerPage })));
const ImageCropperPage = React.lazy(() => import('./components/pages/ImageCropperPage').then(m => ({ default: m.ImageCropperPage })));
const JpgToWebpConverterPage = React.lazy(() => import('./components/pages/JpgToWebpConverterPage').then(m => ({ default: m.JpgToWebpConverterPage })));
const PngToJpgConverterPage = React.lazy(() => import('./components/pages/PngToJpgConverterPage').then(m => ({ default: m.PngToJpgConverterPage })));
const LoremIpsumGeneratorPage = React.lazy(() => import('./components/pages/LoremIpsumGeneratorPage').then(m => ({ default: m.LoremIpsumGeneratorPage })));
const RandomNumberGeneratorPage = React.lazy(() => import('./components/pages/RandomNumberGeneratorPage').then(m => ({ default: m.RandomNumberGeneratorPage })));
const DuplicateLineRemoverPage = React.lazy(() => import('./components/pages/DuplicateLineRemoverPage').then(m => ({ default: m.DuplicateLineRemoverPage })));
const WhitespaceCleanerPage = React.lazy(() => import('./components/pages/WhitespaceCleanerPage').then(m => ({ default: m.WhitespaceCleanerPage })));
const SocialMediaEngagementPage = React.lazy(() => import('./components/pages/SocialMediaEngagementPage').then(m => ({ default: m.SocialMediaEngagementPage })));
const TikTokEngagementPage = React.lazy(() => import('./components/pages/TikTokEngagementPage').then(m => ({ default: m.TikTokEngagementPage })));
const YouTubeEngagementPage = React.lazy(() => import('./components/pages/YouTubeEngagementPage').then(m => ({ default: m.YouTubeEngagementPage })));
const VideoAspectRatioPage = React.lazy(() => import('./components/pages/VideoAspectRatioPage').then(m => ({ default: m.VideoAspectRatioPage })));
const CaseConverterPage = React.lazy(() => import('./components/pages/CaseConverterPage').then(m => ({ default: m.CaseConverterPage })));
const UnixTimestampConverterPage = React.lazy(() => import('./components/pages/UnixTimestampConverterPage').then(m => ({ default: m.UnixTimestampConverterPage })));
const UtmLinkBuilderPage = React.lazy(() => import('./components/pages/UtmLinkBuilderPage').then(m => ({ default: m.UtmLinkBuilderPage })));
const RegexTesterPage = React.lazy(() => import('./components/pages/RegexTesterPage').then(m => ({ default: m.RegexTesterPage })));
const CssBoxShadowPage = React.lazy(() => import('./components/pages/CssBoxShadowPage').then(m => ({ default: m.CssBoxShadowPage })));
const CssGradientPage = React.lazy(() => import('./components/pages/CssGradientPage').then(m => ({ default: m.CssGradientPage })));
const CaptionCharacterCounterPage = React.lazy(() => import('./components/pages/CaptionCharacterCounterPage').then(m => ({ default: m.CaptionCharacterCounterPage })));
const UrlSlugGeneratorPage = React.lazy(() => import('./components/pages/UrlSlugGeneratorPage').then(m => ({ default: m.UrlSlugGeneratorPage })));
const ImageResizerPage = React.lazy(() => import('./components/pages/ImageResizerPage').then(m => ({ default: m.ImageResizerPage })));
const WebsiteStatusCheckerPage = React.lazy(() => import('./components/pages/WebsiteStatusCheckerPage').then(m => ({ default: m.WebsiteStatusCheckerPage })));
const EditPdfOnlinePage = React.lazy(() => import('./components/pages/EditPdfOnlinePage').then(m => ({ default: m.EditPdfOnlinePage })));
const ImageSteganographyPage = React.lazy(() => import('./components/pages/ImageSteganographyPage').then(m => ({ default: m.ImageSteganographyPage })));
const EcommerceFormulasGuidePage = React.lazy(() => import('./components/pages/EcommerceFormulasGuidePage').then(m => ({ default: m.EcommerceFormulasGuidePage })));
const AboutPage = React.lazy(() => import('./components/pages/AboutPage').then(m => ({ default: m.AboutPage })));
const PrivacyPolicyPage = React.lazy(() => import('./components/pages/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const TermsPage = React.lazy(() => import('./components/pages/TermsPage').then(m => ({ default: m.TermsPage })));
const ContactPage = React.lazy(() => import('./components/pages/ContactPage').then(m => ({ default: m.ContactPage })));
const ToolsDirectoryPage = React.lazy(() => import('./components/pages/ToolsDirectoryPage').then(m => ({ default: m.ToolsDirectoryPage })));
const AiTokenCostCalculatorPage = React.lazy(() => import('./components/pages/AiTokenCostCalculatorPage').then(m => ({ default: m.AiTokenCostCalculatorPage })));
const PxToRemConverterPage = React.lazy(() => import('./components/pages/PxToRemConverterPage').then(m => ({ default: m.PxToRemConverterPage })));
const BackgroundRemoverPage = React.lazy(() => import('./components/pages/BackgroundRemoverPage').then(m => ({ default: m.BackgroundRemoverPage })));
const WhisperTranscriberPage = React.lazy(() => import('./components/pages/WhisperTranscriberPage').then(m => ({ default: m.WhisperTranscriberPage })));
const PdfRedactionSanitizerPage = React.lazy(() => import('./components/pages/PdfRedactionSanitizerPage').then(m => ({ default: m.PdfRedactionSanitizerPage })));
const ThermalLabelBarcodeStudioPage = React.lazy(() => import('./components/pages/ThermalLabelBarcodeStudioPage').then(m => ({ default: m.ThermalLabelBarcodeStudioPage })));
const SafeZoneCheckerPage = React.lazy(() => import('./components/pages/SafeZoneCheckerPage').then(m => ({ default: m.SafeZoneCheckerPage })));
const PayoutStatementAuditorPage = React.lazy(() => import('./components/pages/PayoutStatementAuditorPage').then(m => ({ default: m.PayoutStatementAuditorPage })));
const DeMinimisTariffCalculatorPage = React.lazy(() => import('./components/pages/DeMinimisTariffCalculatorPage').then(m => ({ default: m.DeMinimisTariffCalculatorPage })));
const TikTokShopSampleRoiPage = React.lazy(() => import('./components/pages/TikTokShopSampleRoiPage').then(m => ({ default: m.TikTokShopSampleRoiPage })));
const PolarVsLemonSqueezyPage = React.lazy(() => import('./components/pages/PolarVsLemonSqueezyPage').then(m => ({ default: m.PolarVsLemonSqueezyPage })));
const StanStoreVsBeaconsPage = React.lazy(() => import('./components/pages/StanStoreVsBeaconsPage').then(m => ({ default: m.StanStoreVsBeaconsPage })));
const SkoolVsKajabiPage = React.lazy(() => import('./components/pages/SkoolVsKajabiPage').then(m => ({ default: m.SkoolVsKajabiPage })));
const AmazonFbaLowInventoryPage = React.lazy(() => import('./components/pages/AmazonFbaLowInventoryPage').then(m => ({ default: m.AmazonFbaLowInventoryPage })));
const TemuLocalSellerProfitPage = React.lazy(() => import('./components/pages/TemuLocalSellerProfitPage').then(m => ({ default: m.TemuLocalSellerProfitPage })));
const WhatnotFeeCalculatorPage = React.lazy(() => import('./components/pages/WhatnotFeeCalculatorPage').then(m => ({ default: m.WhatnotFeeCalculatorPage })));
const C2paInspectorPage = React.lazy(() => import('./components/pages/C2paInspectorPage').then(m => ({ default: m.C2paInspectorPage })));
const TikTokSafeZoneCheckerPage = React.lazy(() => import('./components/pages/TikTokSafeZoneCheckerPage').then(m => ({ default: m.TikTokSafeZoneCheckerPage })));
const WhatsAppChatViewerPage = React.lazy(() => import('./components/pages/WhatsAppChatViewerPage').then(m => ({ default: m.WhatsAppChatViewerPage })));
const EuGpsrLabelGeneratorPage = React.lazy(() => import('./components/pages/EuGpsrLabelGeneratorPage').then(m => ({ default: m.EuGpsrLabelGeneratorPage })));
const AtsResumeDebuggerPage = React.lazy(() => import('./components/pages/AtsResumeDebuggerPage').then(m => ({ default: m.AtsResumeDebuggerPage })));
const TailwindV3ToV4ConverterPage = React.lazy(() => import('./components/pages/TailwindV3ToV4ConverterPage').then(m => ({ default: m.TailwindV3ToV4ConverterPage })));
const YouTubeThumbnailTesterPage = React.lazy(() => import('./components/pages/YouTubeThumbnailTesterPage').then(m => ({ default: m.YouTubeThumbnailTesterPage })));
const BulkHeicAvifConverterPage = React.lazy(() => import('./components/pages/BulkHeicAvifConverterPage').then(m => ({ default: m.BulkHeicAvifConverterPage })));
const ShopifyCodRtoProfitCalculatorPage = React.lazy(() => import('./components/pages/ShopifyCodRtoProfitCalculatorPage').then(m => ({ default: m.ShopifyCodRtoProfitCalculatorPage })));
const TikTokGmvMaxVsMetaAdsSimulatorPage = React.lazy(() => import('./components/pages/TikTokGmvMaxVsMetaAdsSimulatorPage').then(m => ({ default: m.TikTokGmvMaxVsMetaAdsSimulatorPage })));
const WcagApcaContrastLuminanceCalculatorPage = React.lazy(() => import('./components/pages/WcagApcaContrastLuminanceCalculatorPage').then(m => ({ default: m.WcagApcaContrastLuminanceCalculatorPage })));
const YouTubeShortsTikTokRpmCalculatorPage = React.lazy(() => import('./components/pages/YouTubeShortsTikTokRpmCalculatorPage').then(m => ({ default: m.YouTubeShortsTikTokRpmCalculatorPage })));
const PdfBankStatementInvoiceRedactorPage = React.lazy(() => import('./components/pages/PdfBankStatementInvoiceRedactorPage').then(m => ({ default: m.PdfBankStatementInvoiceRedactorPage })));
const EcommerceUnitEconomicsWaterfallPage = React.lazy(() => import('./components/pages/EcommerceUnitEconomicsWaterfallPage').then(m => ({ default: m.EcommerceUnitEconomicsWaterfallPage })));
const EtsyFeeCalculatorPage = React.lazy(() => import('./components/pages/EtsyFeeCalculatorPage').then(m => ({ default: m.EtsyFeeCalculatorPage })));
const ShopifyFeeCalculatorPage = React.lazy(() => import('./components/pages/ShopifyFeeCalculatorPage').then(m => ({ default: m.ShopifyFeeCalculatorPage })));
const TikTokShopUsFeePage = React.lazy(() => import('./components/pages/TikTokShopUsFeePage').then(m => ({ default: m.TikTokShopUsFeePage })));
const TikTokShopUkVatPage = React.lazy(() => import('./components/pages/TikTokShopUkVatPage').then(m => ({ default: m.TikTokShopUkVatPage })));
const StripeFeeCalculatorPage = React.lazy(() => import('./components/pages/StripeFeeCalculatorPage').then(m => ({ default: m.StripeFeeCalculatorPage })));
const PaypalFeeCalculatorPage = React.lazy(() => import('./components/pages/PaypalFeeCalculatorPage').then(m => ({ default: m.PaypalFeeCalculatorPage })));
const MorVsStripePage = React.lazy(() => import('./components/pages/MorVsStripePage').then(m => ({ default: m.MorVsStripePage })));
const EuParcelDutyCalculatorPage = React.lazy(() => import('./components/pages/EuParcelDutyCalculatorPage').then(m => ({ default: m.EuParcelDutyCalculatorPage })));
const ProgrammaticWorkbenchPage = React.lazy(() => import('./components/pages/ProgrammaticWorkbenchPage').then(m => ({ default: m.ProgrammaticWorkbenchPage })));
import { PROGRAMMATIC_ROUTES } from './data/programmatic-seo-matrix';
import {
  BottomTabBar,
  CategoryBottomSheet,
  BottomSheet,
  triggerHaptic,
} from './components/mobile/MobilePrimitives';
import { ArrowRight, Bookmark } from 'lucide-react';
import { syncDocumentHeadForPath } from './utils/seoSchema';

const THEME_STORAGE_KEY = 'swiftkithub_theme_v1';

export function getRouteNativeCurrency(path: string): { symbol: string; code: string } {
  if (path === '/tiktok-shop-fee-calculator-uk') return { symbol: '£', code: 'GBP' };
  if (path === '/eu-3-euro-low-value-parcel-duty-ioss') return { symbol: '€', code: 'EUR' };
  return { symbol: '$', code: 'USD' };
}

const WorkbenchSkeleton: React.FC = () => (
  <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full animate-pulse" aria-hidden="true">
    <div className="h-8 bg-slate-200/60 rounded-xl w-64 mb-4" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-5 h-[420px] bg-slate-100/80 rounded-2xl border border-slate-200/50" />
      <div className="lg:col-span-7 h-[420px] bg-slate-100/80 rounded-2xl border border-slate-200/50" />
    </div>
  </main>
);

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname.replace(/\/$/, '') || '/';
    }
    return '/';
  });

  // Force 100% pure light theme across the application
  const theme = 'light';

  const [isProModalOpen, setIsProModalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [commandPaletteQuery, setCommandPaletteQuery] = useState<string>('');

  // Mobile sheet states (Categories & Pinned Tools)
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState<boolean>(false);
  const [selectedSheetCategoryId, setSelectedSheetCategoryId] = useState<string | null>(null);
  const [isPinnedSheetOpen, setIsPinnedSheetOpen] = useState<boolean>(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  const { symbol: activeSymbol, code: activeCode } = getRouteNativeCurrency(currentPath);

  const matchedCategory = CATEGORIES.find((c) => c.path === currentPath);

  let comingSoonMatch: { tool: ToolItem; categorySlug: string } | null = null;
  for (const cat of CATEGORIES) {
    const t = cat.tools.find(
      (tool) => tool.path === currentPath && (tool.status === 'coming_soon' || (tool.status as string) === 'coming-soon')
    );
    if (t) {
      comingSoonMatch = { tool: t, categorySlug: cat.slug };
      break;
    }
  }

  const matchedRoute = ALL_ROUTES.find((r) => {
    if (r.path === '/' && (currentPath === '/' || currentPath === '')) return true;
    if (!INDEXABLE_KEEP_SLUGS.has(r.slug)) return false;
    return r.path === currentPath;
  });

  const matchedProgrammatic = PROGRAMMATIC_ROUTES.find(
    (p) => (p.path === currentPath || p.legacyAliasPath === currentPath || p.slug === currentPath.replace(/^\//, '')) && INDEXABLE_KEEP_SLUGS.has(p.slug)
  );

  // Normalize legacy nested alias paths to flat canonical URLs without reloading
  useEffect(() => {
    if (matchedProgrammatic && matchedProgrammatic.legacyAliasPath && currentPath === matchedProgrammatic.legacyAliasPath) {
      window.history.replaceState(null, '', matchedProgrammatic.path);
    }
  }, [matchedProgrammatic, currentPath]);

  // Redirect legacy /tools, /popular, /new to homepage #calculators
  useEffect(() => {
    if (currentPath === '/tools' || currentPath === '/popular' || currentPath === '/new') {
      window.history.replaceState(null, '', '/#calculators');
      setCurrentPath('/');
      setTimeout(() => {
        const el = document.getElementById('calculators');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }, [currentPath]);

  const isSpecialPath =
    currentPath === '/' ||
    currentPath === '' ||
    currentPath === '/tools' ||
    currentPath === '/popular' ||
    currentPath === '/new';

  const isNotFound = !matchedRoute && !isSpecialPath;
  const activeRoute: RouteDefinition = matchedRoute || (matchedProgrammatic ? {
    slug: matchedProgrammatic.slug,
    path: matchedProgrammatic.path,
    title: matchedProgrammatic.title,
    metaDescription: matchedProgrammatic.metaDescription,
    h1: matchedProgrammatic.h1,
    subtitle: matchedProgrammatic.subtitle,
    targetKeyword: matchedProgrammatic.title.split('|')[0].trim(),
    badge: '100% Client-Side Workbench • 2026 Industry Formulas • Instant Results',
    category: matchedProgrammatic.categorySlug,
    faqs: matchedProgrammatic.faqs,
  } : ALL_ROUTES[0]);



  // Sync pinned tools for mobile bottom tab bar badge & pinned sheet
  useEffect(() => {
    const syncPins = () => {
      setPinnedIds(getPinnedToolIds());
    };
    syncPins();
    window.addEventListener('swiftkithub-pins-updated', syncPins);
    return () => window.removeEventListener('swiftkithub-pins-updated', syncPins);
  }, []);

  const handleTogglePin = (e: React.MouseEvent, toolId: string) => {
    e.preventDefault();
    e.stopPropagation();
    triggerHaptic(6);
    const updated = togglePinnedToolId(toolId);
    setPinnedIds(updated);
  };

  // Strictly enforce 100% light theme globally
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = 'light';
      document.documentElement.classList.remove('dark');
      try {
        localStorage.removeItem(THEME_STORAGE_KEY);
        localStorage.removeItem('theme');
      } catch {
        // ignore
      }
    }
  }, []);



  const handleOpenCommandPalette = (initialQuery = '') => {
    setCommandPaletteQuery(initialQuery);
    setIsCommandPaletteOpen(true);
  };

  const handleOpenCategorySheet = (categoryId: string | null = null) => {
    setSelectedSheetCategoryId(categoryId);
    setIsCategorySheetOpen(true);
  };

  // Global keyboard shortcuts: Cmd/Ctrl + K or "/" (when not typing in an input)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteQuery('');
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (!isEditable && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setCommandPaletteQuery('');
        setIsCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Record recent tool visits automatically when navigating to a tool route & sync SEO Head + JSON-LD Schema
  useEffect(() => {
    if (!isNotFound) {
      syncDocumentHeadForPath(currentPath);
      if (currentPath && currentPath !== '/' && currentPath !== '/tools') {
        const slug = currentPath.replace(/^\//, '');
        recordRecentTool(slug);
      }
    }
  }, [currentPath, isNotFound]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/$/, '') || '/';
      setCurrentPath(path);

      const handlePopState = () => {
        const newPath = window.location.pathname.replace(/\/$/, '') || '/';
        React.startTransition(() => {
          setCurrentPath(newPath);
        });
        window.scrollTo({ top: 0, behavior: 'instant' });
      };
      window.addEventListener('popstate', handlePopState);

      const handleAnchorClick = (e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

        const target = (e.target as HTMLElement).closest('a');
        if (!target) return;
        const href = target.getAttribute('href');
        if (!href) return;

        if (
          href.startsWith('http://') ||
          href.startsWith('https://') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          href.startsWith('blob:') ||
          href.startsWith('data:') ||
          target.hasAttribute('download') ||
          target.getAttribute('target') === '_blank' ||
          href.startsWith('#')
        ) {
          return;
        }

        try {
          const url = new URL(href, window.location.origin);
          if (url.origin === window.location.origin) {
            e.preventDefault();
            const cleanPath = url.pathname.replace(/\/$/, '') || '/';
            const currentCleanPath = window.location.pathname.replace(/\/$/, '') || '/';
            const isDifferentPath = cleanPath !== currentCleanPath;
            const isDifferentSearch = url.search !== window.location.search;

            if (isDifferentPath || isDifferentSearch) {
              window.history.pushState({}, '', url.pathname + url.search + url.hash);
              React.startTransition(() => {
                setCurrentPath(cleanPath);
              });
              if (url.hash) {
                setTimeout(() => {
                  const el = document.querySelector(url.hash);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              } else {
                window.scrollTo({ top: 0, behavior: 'instant' });
              }
            }
          }
        } catch {
          // fallback to default navigation
        }
      };

      document.addEventListener('click', handleAnchorClick);

      return () => {
        window.removeEventListener('popstate', handlePopState);
        document.removeEventListener('click', handleAnchorClick);
      };
    }
  }, []);



  const parentCategory =
    CATEGORIES.find((c) =>
      c.tools.some(
        (t) =>
          t.path === currentPath ||
          (currentPath === '/' && t.path === '/break-even-roas-calculator')
      )
    ) || CATEGORIES[0];

  const pinnedToolsList: RegistryTool[] = pinnedIds
    .map((id) => ALL_REGISTRY_TOOLS.find((t) => t.id === id))
    .filter((t): t is RegistryTool => Boolean(t));

  // Hide the bottom tab bar on UniversalCalculator tool pages where StickyResultBar is shown
  const isUniversalCalcPage =
    !isNotFound &&
    currentPath !== '/' &&
    currentPath !== '/tools' &&
    ![
      'about',
      'privacy-policy',
      'terms-of-service',
      'contact',
      'payout-statement-auditor',
      'amazon-fba-low-inventory-fee-calculator',
      'etsy-fee-calculator',
      'shopify-fee-calculator',
      'break-even-roas-calculator',
      'product-margin-calculator',
      'us-cbp-de-minimis-800-suspension-calculator',
      'eu-3-euro-low-value-parcel-duty-ioss',
      'tiktok-shop-fee-calculator-us',
      'tiktok-shop-fee-calculator-uk',
      'stripe-fee-calculator',
      'paypal-fee-calculator',
      'stripe-vs-lemon-squeezy-vs-polar-mor',
    ].includes(activeRoute.slug);

  const isEmbed = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).get('embed') === '1' ||
    new URLSearchParams(window.location.search).get('embed') === 'true'
  );

  return (
    <div className={`min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased selection:bg-[#6929EC]/15 ${isEmbed ? 'p-2 sm:p-4' : ''}`}>
      {/* 1. Workbench Sticky Header (Hidden in Embed Mode) */}
      {!isEmbed && (
        <Header
          currentPath={currentPath}
          onOpenProModal={() => setIsProModalOpen(true)}
          onOpenCommandPalette={handleOpenCommandPalette}
          onOpenCategorySheet={handleOpenCategorySheet}
          theme="light"
        />
      )}

      {/* Global Command Palette (⌘K / Ctrl+K / /) */}
      {!isEmbed && (
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          initialQuery={commandPaletteQuery}
          theme="light"
        />
      )}

      {/* Mobile & Tablet Category Bottom Sheet */}
      {!isEmbed && (
        <CategoryBottomSheet
          isOpen={isCategorySheetOpen}
          onClose={() => setIsCategorySheetOpen(false)}
          selectedCategoryId={selectedSheetCategoryId}
          onSelectCategoryId={setSelectedSheetCategoryId}
          pinnedIds={pinnedIds}
          onTogglePin={handleTogglePin}
        />
      )}

      {/* Mobile Pinned Tools Bottom Sheet */}
      {!isEmbed && (
        <BottomSheet
          isOpen={isPinnedSheetOpen}
          onClose={() => setIsPinnedSheetOpen(false)}
          title="Pinned Instruments"
          subtitle={`${pinnedToolsList.length} tools saved in your browser`}
        >
          {pinnedToolsList.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[var(--surface-2)] text-[var(--ink-2)] flex items-center justify-center mx-auto">
                <Bookmark className="w-5 h-5" />
              </div>
              <div className="font-display font-bold text-base text-[var(--ink)]">
                No pinned tools yet
              </div>
              <p className="text-sm text-[var(--ink-2)] max-w-xs mx-auto">
                Tap the bookmark icon on any calculator or suite row to pin it here for instant thumb access.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {pinnedToolsList.map((tool) => (
                <div
                  key={tool.id}
                  className="relative min-h-[56px] px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)] hover:bg-[#F4F1FA] border border-[var(--card-border)] hover:border-[#6929EC]/40 flex items-center justify-between gap-3 transition-colors group"
                >
                  <a
                    href={tool.path}
                    onClick={() => {
                      recordRecentTool(tool.id);
                      setIsPinnedSheetOpen(false);
                    }}
                    className="min-w-0 flex-1 after:absolute after:inset-0 after:z-10"
                  >
                    <div className="font-display font-bold text-[15px] text-[var(--ink)] group-hover:text-[#6929EC] truncate">
                      {tool.name}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ink-2)] group-hover:text-[#6929EC]/80 truncate mt-0.5">
                      {tool.formula}
                    </div>
                  </a>
                  <button
                    type="button"
                    aria-label={`Unpin ${tool.name}`}
                    onClick={(e) => handleTogglePin(e, tool.id)}
                    className="relative z-20 w-11 h-11 rounded-full flex items-center justify-center text-[#6929EC] group-hover:text-[#5B21D6] cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </BottomSheet>
      )}

      <ErrorBoundary>
        <React.Suspense fallback={<WorkbenchSkeleton />}>
        {currentPath === '/' || currentPath === '/popular' || currentPath === '/new' || currentPath === '/tools' ? (
          <main className="flex-1 w-full">
            <HomePage
              currencySymbol={activeSymbol}
              currencyCode={activeCode}
              onOpenCommandPalette={handleOpenCommandPalette}
              onOpenCategorySheet={handleOpenCategorySheet}
            />
          </main>
        ) : isNotFound ? (
          <main className="flex-1 w-full">
            <NotFoundPage
              onOpenCommandPalette={handleOpenCommandPalette}
              onOpenCategorySheet={handleOpenCategorySheet}
            />
          </main>
        ) : activeRoute.slug === 'roas-calculator' ? (
        <main className="flex-1 w-full">
          <RoasCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'break-even-roas-calculator' ? (
        <main className="flex-1 w-full">
          <BreakEvenCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'cpm-cpc-ctr-calculator' ? (
        <main className="flex-1 w-full">
          <CpmCpcCtrCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'meta-ads-profit-calculator' ? (
        <main className="flex-1 w-full">
          <MetaAdsProfitCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'product-margin-calculator' ? (
        <main className="flex-1 w-full">
          <ProductMarginCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'cpa-cost-per-lead-calculator' ? (
        <main className="flex-1 w-full">
          <CpaCostPerLeadCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'ltv-cac-ratio-calculator' ? (
        <main className="flex-1 w-full">
          <LtvCacRatioCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'average-order-value-calculator' ? (
        <main className="flex-1 w-full">
          <AverageOrderValueCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'ad-budget-conversion-forecast' ? (
        <main className="flex-1 w-full">
          <AdBudgetConversionForecastPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-ads-performance-calculator' ? (
        <main className="flex-1 w-full">
          <TikTokAdsPerformanceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'percentage-calculator' ? (
        <main className="flex-1 w-full">
          <PercentageCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'discount-calculator' ? (
        <main className="flex-1 w-full">
          <DiscountCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'age-calculator' ? (
        <main className="flex-1 w-full">
          <AgeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'date-difference-calculator' ? (
        <main className="flex-1 w-full">
          <DateDifferenceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'unit-converter' ? (
        <main className="flex-1 w-full">
          <UnitConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tip-calculator' ? (
        <main className="flex-1 w-full">
          <TipCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'compound-interest-calculator' ? (
        <main className="flex-1 w-full">
          <CompoundInterestCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'serp-preview' ? (
        <main className="flex-1 w-full">
          <SerpPreviewPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'open-graph-preview' ? (
        <main className="flex-1 w-full">
          <OpenGraphPreviewPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'meta-tag-checker' ? (
        <main className="flex-1 w-full">
          <MetaTagGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'sitemap-xml-validator' ? (
        <main className="flex-1 w-full">
          <SitemapXmlValidatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'robots-txt-validator' ? (
        <main className="flex-1 w-full">
          <RobotsTxtValidatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'merge-split-pdf' ? (
        <main className="flex-1 w-full">
          <MergeSplitPdfPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'compress-pdf' ? (
        <main className="flex-1 w-full">
          <CompressPdfPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'rotate-reorder-pdf' ? (
        <main className="flex-1 w-full">
          <RotateReorderPdfPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'image-to-pdf' ? (
        <main className="flex-1 w-full">
          <ImageToPdfConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'pdf-to-images' ? (
        <main className="flex-1 w-full">
          <PdfToImagesPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'shipping-cost-fee-calculator' ? (
        <main className="flex-1 w-full">
          <ShippingCostFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'discount-sale-price-calculator' ? (
        <main className="flex-1 w-full">
          <DiscountSalePriceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'image-compressor' ? (
        <main className="flex-1 w-full">
          <ImageCompressorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'sign-pdf' ? (
        <main className="flex-1 w-full">
          <SignPdfPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'social-media-image-resizer' ? (
        <main className="flex-1 w-full">
          <SocialMediaResizerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'qr-code-generator' ? (
        <main className="flex-1 w-full">
          <QrCodeGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'word-counter' ? (
        <main className="flex-1 w-full">
          <WordCounterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'json-formatter-validator' ? (
        <main className="flex-1 w-full">
          <JsonFormatterValidatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'password-generator' ? (
        <main className="flex-1 w-full">
          <PasswordGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'base64-encoder-decoder' ? (
        <main className="flex-1 w-full">
          <Base64EncoderDecoderPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'uuid-generator' ? (
        <main className="flex-1 w-full">
          <UuidGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'url-encoder-decoder' ? (
        <main className="flex-1 w-full">
          <UrlEncoderDecoderPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'color-code-converter' ? (
        <main className="flex-1 w-full">
          <ColorCodeConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'jwt-decoder' ? (
        <main className="flex-1 w-full">
          <JwtDecoderPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'text-diff-checker' ? (
        <main className="flex-1 w-full">
          <TextDiffCheckerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'image-cropper' ? (
        <main className="flex-1 w-full">
          <ImageCropperPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'jpg-to-webp-converter' ? (
        <main className="flex-1 w-full">
          <JpgToWebpConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'png-to-jpg-converter' ? (
        <main className="flex-1 w-full">
          <PngToJpgConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'lorem-ipsum-generator' ? (
        <main className="flex-1 w-full">
          <LoremIpsumGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'random-number-generator' ? (
        <main className="flex-1 w-full">
          <RandomNumberGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'duplicate-line-remover' ? (
        <main className="flex-1 w-full">
          <DuplicateLineRemoverPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'whitespace-cleaner' ? (
        <main className="flex-1 w-full">
          <WhitespaceCleanerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'social-media-engagement-calculator' ? (
        <main className="flex-1 w-full">
          <SocialMediaEngagementPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-engagement-rate-calculator' ? (
        <main className="flex-1 w-full">
          <TikTokEngagementPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'youtube-engagement-calculator' ? (
        <main className="flex-1 w-full">
          <YouTubeEngagementPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'video-aspect-ratio-calculator' ? (
        <main className="flex-1 w-full">
          <VideoAspectRatioPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'case-converter' ? (
        <main className="flex-1 w-full">
          <CaseConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'unix-timestamp-converter' ? (
        <main className="flex-1 w-full">
          <UnixTimestampConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'utm-link-builder' ? (
        <main className="flex-1 w-full">
          <UtmLinkBuilderPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'regex-tester' ? (
        <main className="flex-1 w-full">
          <RegexTesterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'css-box-shadow-generator' ? (
        <main className="flex-1 w-full">
          <CssBoxShadowPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'css-gradient-generator' ? (
        <main className="flex-1 w-full">
          <CssGradientPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'caption-character-counter' ? (
        <main className="flex-1 w-full">
          <CaptionCharacterCounterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'url-slug-generator' ? (
        <main className="flex-1 w-full">
          <UrlSlugGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'image-resizer' ? (
        <main className="flex-1 w-full">
          <ImageResizerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'website-status-checker' ? (
        <main className="flex-1 w-full">
          <WebsiteStatusCheckerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'edit-pdf-online' ? (
        <main className="flex-1 w-full">
          <EditPdfOnlinePage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'image-steganography' ? (
        <main className="flex-1 w-full">
          <ImageSteganographyPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'ai-token-cost-calculator' ? (
        <main className="flex-1 w-full">
          <AiTokenCostCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'px-to-rem-converter' ? (
        <main className="flex-1 w-full">
          <PxToRemConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'payout-statement-auditor' ? (
        <main className="flex-1 w-full">
          <PayoutStatementAuditorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'background-remover' ? (
        <main className="flex-1 w-full">
          <BackgroundRemoverPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'whisper-transcriber' ? (
        <main className="flex-1 w-full">
          <WhisperTranscriberPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'pdf-redaction-metadata-sanitizer' ? (
        <main className="flex-1 w-full">
          <PdfRedactionSanitizerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'thermal-label-barcode-studio' ? (
        <main className="flex-1 w-full">
          <ThermalLabelBarcodeStudioPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-safe-zone-checker' ? (
        <main className="flex-1 w-full">
          <SafeZoneCheckerPage route={activeRoute} platform="tiktok" currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'instagram-reels-safe-zone-checker' ? (
        <main className="flex-1 w-full">
          <SafeZoneCheckerPage route={activeRoute} platform="reels" currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'youtube-shorts-safe-zone-checker' ? (
        <main className="flex-1 w-full">
          <SafeZoneCheckerPage route={activeRoute} platform="shorts" currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'meta-ads-9x16-safe-zone-preview' ? (
        <main className="flex-1 w-full">
          <SafeZoneCheckerPage route={activeRoute} platform="meta-ads" currencySymbol={activeSymbol} />
        </main>
      ) : (activeRoute.slug === 'us-cbp-de-minimis-800-suspension-calculator' || activeRoute.slug === 'de-minimis-tariff-dropshipping-calculator') ? (
        <main className="flex-1 w-full">
          <DeMinimisTariffCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-shop-sample-roi-calculator' ? (
        <main className="flex-1 w-full">
          <TikTokShopSampleRoiPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'polar-vs-lemon-squeezy-fee-calculator' ? (
        <main className="flex-1 w-full">
          <PolarVsLemonSqueezyPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'stan-store-vs-beacons-calculator' ? (
        <main className="flex-1 w-full">
          <StanStoreVsBeaconsPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'skool-vs-kajabi-fee-calculator' ? (
        <main className="flex-1 w-full">
          <SkoolVsKajabiPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'amazon-fba-low-inventory-fee-calculator' ? (
        <main className="flex-1 w-full">
          <AmazonFbaLowInventoryPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'temu-local-seller-profit-calculator' ? (
        <main className="flex-1 w-full">
          <TemuLocalSellerProfitPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'whatnot-fee-calculator' ? (
        <main className="flex-1 w-full">
          <WhatnotFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'c2pa-ai-credentials-inspector' ? (
        <main className="flex-1 w-full">
          <C2paInspectorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-reels-safe-zone-checker' ? (
        <main className="flex-1 w-full">
          <TikTokSafeZoneCheckerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'whatsapp-chat-viewer-pdf-export' ? (
        <main className="flex-1 w-full">
          <WhatsAppChatViewerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'eu-gpsr-label-generator' ? (
        <main className="flex-1 w-full">
          <EuGpsrLabelGeneratorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'ats-resume-parser-debugger' ? (
        <main className="flex-1 w-full">
          <AtsResumeDebuggerPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tailwind-v3-to-v4-converter' ? (
        <main className="flex-1 w-full">
          <TailwindV3ToV4ConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'youtube-thumbnail-preview-tester' ? (
        <main className="flex-1 w-full">
          <YouTubeThumbnailTesterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'bulk-heic-avif-converter' ? (
        <main className="flex-1 w-full">
          <BulkHeicAvifConverterPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'shopify-cod-rto-profit-calculator' ? (
        <main className="flex-1 w-full">
          <ShopifyCodRtoProfitCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-gmv-max-vs-meta-ads-simulator' ? (
        <main className="flex-1 w-full">
          <TikTokGmvMaxVsMetaAdsSimulatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'wcag-apca-contrast-luminance-calculator' ? (
        <main className="flex-1 w-full">
          <WcagApcaContrastLuminanceCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'youtube-shorts-tiktok-rpm-calculator' ? (
        <main className="flex-1 w-full">
          <YouTubeShortsTikTokRpmCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'pdf-bank-statement-invoice-redactor' ? (
        <main className="flex-1 w-full">
          <PdfBankStatementInvoiceRedactorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'ecommerce-unit-economics-waterfall' ? (
        <main className="flex-1 w-full">
          <EcommerceUnitEconomicsWaterfallPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'etsy-fee-calculator' ? (
        <main className="flex-1 w-full">
          <EtsyFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'shopify-fee-calculator' ? (
        <main className="flex-1 w-full">
          <ShopifyFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-shop-fee-calculator-us' ? (
        <main className="flex-1 w-full">
          <TikTokShopUsFeePage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'tiktok-shop-fee-calculator-uk' ? (
        <main className="flex-1 w-full">
          <TikTokShopUkVatPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'stripe-fee-calculator' ? (
        <main className="flex-1 w-full">
          <StripeFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'paypal-fee-calculator' ? (
        <main className="flex-1 w-full">
          <PaypalFeeCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'stripe-vs-lemon-squeezy-vs-polar-mor' ? (
        <main className="flex-1 w-full">
          <MorVsStripePage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : activeRoute.slug === 'eu-3-euro-low-value-parcel-duty-ioss' ? (
        <main className="flex-1 w-full">
          <EuParcelDutyCalculatorPage route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : matchedProgrammatic ? (
        <main className="flex-1 w-full">
          <ProgrammaticWorkbenchPage routeConfig={matchedProgrammatic} currencySymbol={activeSymbol} />
        </main>
      ) : isUniversalCalcPage ? (
        <main className="flex-1 w-full">
          <UniversalCalculator route={activeRoute} currencySymbol={activeSymbol} />
        </main>
      ) : (
        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
          {matchedCategory ? (
            <CategoryHubPage category={matchedCategory} />
          ) : comingSoonMatch ? (
            <ComingSoonToolPage
              tool={comingSoonMatch.tool}
              categorySlug={comingSoonMatch.categorySlug}
            />
          ) : activeRoute.slug === 'compare-platform-fees' ? (
            <ComparePlatformFeesPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'ecommerce-formulas-guide' ? (
            <EcommerceFormulasGuidePage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'about' ? (
            <AboutPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'privacy-policy' ? (
            <PrivacyPolicyPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'terms-of-service' ? (
            <TermsPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : activeRoute.slug === 'contact' ? (
            <ContactPage route={activeRoute} currencySymbol={activeSymbol} />
          ) : null}
        </main>
          )}
        </React.Suspense>
      </ErrorBoundary>

      {!isEmbed && <Footer />}

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar (<768px) */}
      {!isEmbed && (
        <BottomTabBar
          currentPath={currentPath}
          pinnedCount={pinnedIds.length}
          onOpenCategories={() => handleOpenCategorySheet(null)}
          onOpenSearch={() => handleOpenCommandPalette('')}
          onOpenPinned={() => setIsPinnedSheetOpen(true)}
          hidden={isUniversalCalcPage}
        />
      )}

      {!isEmbed && (
        <ProPreviewModal
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
          toolSlug={activeRoute.slug}
        />
      )}

      {/* Air-Gapped Offline Mode Indicator */}
      {!isEmbed && <OfflineBanner />}

      {/* Non-Intrusive Engagement Bookmark Toast */}
      {!isEmbed && <BookmarkNudgeToast />}
    </div>
  );
};
