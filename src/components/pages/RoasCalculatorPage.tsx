import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { GlobalToolWorkbench } from '../tool-template/GlobalToolWorkbench';
import { RoasCalculatorSeoSection } from '../calculator/RoasCalculatorSeoSection';

interface RoasCalculatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const RoasCalculatorPage: React.FC<RoasCalculatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  return (
    <GlobalToolWorkbench
      route={route}
      currencySymbol={currencySymbol}
      guideTitle="The Brutal Truth About Break-Even ROAS in 2027"
      guideContent={<RoasCalculatorSeoSection />}
    />
  );
};
