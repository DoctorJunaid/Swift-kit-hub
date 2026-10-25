import React, { useState } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RotateReorderPdfTool } from '../tools/pdf/RotateReorderPdfTool';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';

interface RotateReorderPdfPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const RotateReorderPdfPage: React.FC<RotateReorderPdfPageProps> = ({
  route,
  currencySymbol
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleReset = () => {
    // We can broadcast a custom event or let the internal component handle its reset if we lift state.
    // For now, let the tool handle its own state internally, and we'll just force a re-mount via a key.
    setResetKey(k => k + 1);
  };

  const [resetKey, setResetKey] = useState(0);

  return (
    <ToolPageTemplate
      route={route}
      mode="unit" // Not used for this tool
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={handleCopyLink}
      copiedLink={copiedLink}
      showModeToggle={false}
      presetRow={<></>}
      inputsPanel={<></>}
      resultPanel={<RotateReorderPdfTool key={resetKey} />}
      analysisTabs={<></>}
      recommendedRail={<RecommendedToolsRail />}
      guideSection={<></>}
      relatedSection={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
