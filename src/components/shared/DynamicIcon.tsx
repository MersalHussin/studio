
'use client';

import { icons, LucideProps, HelpCircle } from 'lucide-react';
import { memo } from 'react';

interface DynamicIconProps extends LucideProps {
  name: string;
}

const DynamicIcon = memo(({ name, ...props }: DynamicIconProps) => {
  const LucideIcon = icons[name as keyof typeof icons];

  if (!LucideIcon) {
    // Return a default icon or null if the name is invalid
    return <HelpCircle {...props} />;
  }

  return <LucideIcon {...props} />;
});

DynamicIcon.displayName = 'DynamicIcon';

export { DynamicIcon };
