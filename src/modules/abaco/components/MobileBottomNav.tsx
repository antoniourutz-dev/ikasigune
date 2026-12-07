import { SubjectBottomNav } from '../../../campus/ui/SubjectChrome';
import { ABACO_NAV_ITEMS, abacoActiveTab, type AppView } from './TopBar';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export function MobileBottomNav({ activeView, onNavigate }: MobileBottomNavProps) {
  return (
    <SubjectBottomNav
      themeKey="matematicas"
      label="Ábaco Vivo"
      items={ABACO_NAV_ITEMS}
      activeId={abacoActiveTab(activeView)}
      onNavigate={onNavigate}
      tabsFrom="lg"
    />
  );
}
