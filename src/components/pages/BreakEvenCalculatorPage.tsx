import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { GlobalToolWorkbench } from '../tool-template/GlobalToolWorkbench';
import { BreakEvenSeoDeepDive } from '../calculator/BreakEvenSeoDeepDive';

interface BreakEvenCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const BreakEvenCalculatorPage: React.FC<BreakEvenCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  return (
    <GlobalToolWorkbench
      route={route}
      currencySymbol={currencySymbol}
      guideTitle="Break-Even ROAS Calculation: Formulas, Sensitivity & Stop-Loss Rules"
      guideContent={({ inputs, derived, currencySymbol: sym }) => (
        <BreakEvenSeoDeepDive
          price={derived.effectiveAov}
          cogs={inputs.cogs}
          shippingCost={inputs.ship}
          cpa={derived.effectiveCpa}
          breakEvenRoas={derived.breakEvenRoas}
          grossProfitBeforeAds={derived.contributionMargin}
          currencySymbol={sym}
        />
      )}
    />
  );
};
