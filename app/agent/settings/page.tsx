'use client';

import React, { useState } from 'react';
import { Bell, Globe, ShieldCheck } from 'lucide-react';
import { Button, Card, Select, Switch } from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { toast } from 'sonner';

export default function AgentSettingsPage() {
  const [waNotifs, setWaNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);
  const [maskPhone, setMaskPhone] = useState(true);
  const [language, setLanguage] = useState('en');

  return (
    <PageTransition>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Settings
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Customize alerts, preferred regional language, and privacy options
          </p>
        </div>

        <Card padding="lg" className="space-y-5">
          <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary-700" /> Notification Channels
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  WhatsApp Commission Alerts
                </p>
                <p className="text-xs text-ink-600">
                  Instant WhatsApp message when a commission is credited or paid
                </p>
              </div>
              <Switch checked={waNotifs} onChange={setWaNotifs} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  SMS Payout Updates
                </p>
                <p className="text-xs text-ink-600">
                  Receive UTR reference numbers over SMS
                </p>
              </div>
              <Switch checked={smsNotifs} onChange={setSmsNotifs} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink-900">
                  Weekly Email Digest
                </p>
                <p className="text-xs text-ink-600">
                  Summary of top downline orders every Monday morning
                </p>
              </div>
              <Switch checked={emailNotifs} onChange={setEmailNotifs} />
            </div>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary-700" /> Language Preference
          </h2>
          <div className="max-w-xs">
            <Select
              label="Interface Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={[
                { label: 'English (India)', value: 'en' },
                { label: 'हिन्दी (Hindi — Preview)', value: 'hi' },
                { label: 'मराठी (Marathi — Preview)', value: 'mr' },
              ]}
            />
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary-700" /> Privacy (DPDP
            Compliance)
          </h2>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink-900">
                Mask Downline Mobile Numbers
              </p>
              <p className="text-xs text-ink-600">
                Show masked digits (+91 97XXXX1223) in network tree &amp; exports
              </p>
            </div>
            <Switch checked={maskPhone} onChange={setMaskPhone} />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={() => toast.success('Agent settings saved successfully')}
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </PageTransition>
  );
}
