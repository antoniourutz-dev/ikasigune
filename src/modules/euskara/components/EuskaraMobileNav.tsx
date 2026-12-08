import React from 'react';
import type { EuskaraViewId, SupportLanguage } from '../types';
import { SubjectBottomNav } from '../../../campus/ui/SubjectChrome';
import { getEuskaraNavItems } from './EuskaraTopBar';

interface EuskaraMobileNavProps {
  activeView: EuskaraViewId;
  supportLanguage: SupportLanguage;
  onNavigate: (view: EuskaraViewId) => void;
}

export const EuskaraMobileNav: React.FC<EuskaraMobileNavProps> = ({
  activeView,
  supportLanguage,
  onNavigate,
}) => (
  <SubjectBottomNav
    themeKey="euskara"
    label="Euskara Gunea"
    items={getEuskaraNavItems(supportLanguage)}
    activeId={activeView}
    onNavigate={onNavigate}
    tabsFrom="xl"
  />
);
