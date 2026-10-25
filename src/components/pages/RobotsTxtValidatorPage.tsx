import React from 'react';
import { RouteDefinition } from '../../config/routesData';
import { RobotsTxtValidator } from '../calculator/RobotsTxtValidator';

interface RobotsTxtValidatorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const RobotsTxtValidatorPage: React.FC<RobotsTxtValidatorPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <RobotsTxtValidator route={route} />
    </div>
  );
};
