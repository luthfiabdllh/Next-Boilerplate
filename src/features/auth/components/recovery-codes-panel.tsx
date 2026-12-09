'use client';

import { Copy, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';

interface RecoveryCodesPanelProps {
  codes: string[];
  /** Shown as the primary action (e.g. "Continue" after sign-in). */
  doneLabel?: string;
  onDone?: () => void;
}

/**
 * Recovery codes are shown exactly once. Each one replaces an authenticator
 * code once, if the device is lost.
 */
export function RecoveryCodesPanel({
  codes,
  doneLabel = "I've saved these codes",
  onDone,
}: RecoveryCodesPanelProps) {
  const text = codes.join('\n');

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    toast.success('Recovery codes copied');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${siteConfig.name.toLowerCase().replace(/\s+/g, '-')}-recovery-codes.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4" data-testid="recovery-codes">
      <p className="text-sm text-muted-foreground">
        Store these codes somewhere safe. Each code works once if you lose access to your
        authenticator app. They won&apos;t be shown again.
      </p>
      <ul className="grid grid-cols-2 gap-2 rounded-md border bg-muted/40 p-3 font-mono text-sm">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={copy}>
          <Copy className="mr-2 h-4 w-4" aria-hidden="true" /> Copy
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={download}>
          <Download className="mr-2 h-4 w-4" aria-hidden="true" /> Download
        </Button>
      </div>
      {onDone && (
        <Button id="recovery-codes-done" type="button" className="w-full" onClick={onDone}>
          {doneLabel}
        </Button>
      )}
    </div>
  );
}
