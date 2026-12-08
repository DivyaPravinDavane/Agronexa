'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  Camera,
  MapPin,
  Plus,
  Trash2,
  Shield,
  QrCode,
  Landmark,
  Smartphone,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CopyButton,
  ErrorState,
  Input,
  Modal,
  PasswordInput,
  Skeleton,
  Tabs,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { QrCodeSvg } from '@/components/agent/InviteAgentModal';
import {
  deleteAddress,
  getAddresses,
  getAgentSummary,
  saveAddress,
  updateAgentProfile,
} from '@/lib/fakeApi';
import type { Address } from '@/types';
import { toast } from 'sonner';

const personalSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  mobile: z.string().min(10, 'Enter a valid mobile number'),
});

const addressSchema = z.object({
  name: z.string().min(2, 'Required'),
  mobile: z.string().min(10, 'Required'),
  line1: z.string().min(4, 'Required'),
  city: z.string().min(2, 'Required'),
  state: z.string().min(2, 'Required'),
  pincode: z.string().regex(/^\d{6}$/, '6-digit PIN'),
});

const securitySchema = z
  .object({
    currentPassword: z.string().min(6, 'Required'),
    newPassword: z.string().min(6, 'Min 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function AgentProfilePage() {
  const queryClient = useQueryClient();
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutTab, setPayoutTab] = useState('upi');
  const [upiValue, setUpiValue] = useState('divya@okaxis');
  const [bankHolder, setBankHolder] = useState('Divya Davane');
  const [bankAcc, setBankAcc] = useState('918010045674821');
  const [bankIfsc, setBankIfsc] = useState('UTIB0000412');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const { data: agentRes, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['agent-summary'],
    queryFn: getAgentSummary,
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: getAddresses,
  });

  const summary = agentRes?.summary;

  const personalForm = useForm<z.infer<typeof personalSchema>>({
    resolver: zodResolver(personalSchema),
    values: {
      name: summary?.name ?? 'Divya Davane',
      email: summary?.email ?? 'divya@gmail.com',
      mobile: summary?.mobile ?? '+91 98234 56789',
    },
  });

  const addrForm = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
  });

  const secForm = useForm<z.infer<typeof securitySchema>>({
    resolver: zodResolver(securitySchema),
  });

  const profileMutation = useMutation({
    mutationFn: updateAgentProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-summary'] });
      queryClient.invalidateQueries({ queryKey: ['agent-withdrawals'] });
      setEditingPersonal(false);
      setPayoutModalOpen(false);
      toast.success('Profile updated successfully');
    },
  });

  const addressMutation = useMutation({
    mutationFn: saveAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setAddressModalOpen(false);
      setEditingAddress(null);
      toast.success('Address saved');
    },
  });

  const deleteAddrMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.info('Address deleted');
    },
  });

  const handleSavePayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (payoutTab === 'upi') {
      if (!upiValue.includes('@')) {
        toast.error('Please enter a valid UPI ID (e.g. name@okaxis)');
        return;
      }
      profileMutation.mutate({ payoutUpi: upiValue.trim() });
    } else {
      const masked = `XXXXXX${bankAcc.slice(-4)}`;
      profileMutation.mutate({
        payoutBank: {
          accountHolder: bankHolder,
          accountNumberMasked: masked,
          ifsc: bankIfsc.toUpperCase(),
          bankName: 'Verified Bank Account',
        },
      });
    }
  };

  if (isError) {
    return (
      <ErrorState
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading || !summary) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            My Profile
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Manage personal details, verified payout accounts, addresses &amp; security
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Personal Details Card (matches screenshot) */}
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-ink-900">
                  Personal Details
                </h2>
                <Button
                  variant="soft"
                  size="xs"
                  onClick={() => setEditingPersonal((e) => !e)}
                >
                  {editingPersonal ? 'Cancel' : 'Edit'}
                </Button>
              </div>

              {editingPersonal ? (
                <form
                  onSubmit={personalForm.handleSubmit((vals) =>
                    profileMutation.mutate(vals)
                  )}
                  className="space-y-3.5"
                >
                  <Input
                    label="Full Name"
                    error={personalForm.formState.errors.name?.message}
                    {...personalForm.register('name')}
                  />
                  <Input
                    label="Email Address"
                    error={personalForm.formState.errors.email?.message}
                    {...personalForm.register('email')}
                  />
                  <Input
                    label="Mobile Number"
                    error={personalForm.formState.errors.mobile?.message}
                    {...personalForm.register('mobile')}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingPersonal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      loading={profileMutation.isPending}
                    >
                      Save Changes
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setAvatarModalOpen(true)}
                    className="relative group"
                    aria-label="Change profile photo"
                  >
                    {avatarPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarPreview}
                        alt={summary.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-primary-300"
                      />
                    ) : (
                      <Avatar name={summary.name} size="xl" />
                    )}
                    <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary-700 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </button>
                  <div>
                    <p className="text-lg font-extrabold text-ink-900">
                      {summary.name}
                    </p>
                    <p className="text-sm text-ink-600">{summary.email}</p>
                    <p className="text-xs text-ink-400 mt-0.5">
                      {summary.mobile}
                    </p>
                  </div>
                </div>
              )}
            </Card>

            {/* Payout Details Card (matches screenshot) */}
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-ink-900">
                  Payout Details
                </h2>
                <Button
                  variant="soft"
                  size="xs"
                  onClick={() => {
                    setUpiValue(summary.payoutUpi);
                    setPayoutModalOpen(true);
                  }}
                >
                  Edit
                </Button>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-canvas border border-border p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center">
                      <Smartphone className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink-900">
                        UPI ID: {summary.payoutUpi}
                      </p>
                      <p className="text-xs text-ink-400">Primary instant payout</p>
                    </div>
                  </div>
                  <Badge variant="green">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </Badge>
                </div>

                {summary.payoutBank && (
                  <div className="rounded-xl bg-canvas border border-border p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-white border border-border text-ink-600 flex items-center justify-center">
                        <Landmark className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink-900">
                          {summary.payoutBank.bankName}
                        </p>
                        <p className="text-xs text-ink-400">
                          A/C {summary.payoutBank.accountNumberMasked} • IFSC{' '}
                          {summary.payoutBank.ifsc}
                        </p>
                      </div>
                    </div>
                    <Badge variant="neutral">Backup</Badge>
                  </div>
                )}
              </div>
            </Card>

            {/* Addresses Book */}
            <Card padding="lg" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-ink-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary-700" /> Saved Addresses
                </h2>
                <Button
                  size="xs"
                  variant="soft"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setEditingAddress(null);
                    addrForm.reset({
                      name: summary.name,
                      mobile: summary.mobile,
                      line1: '',
                      city: '',
                      state: 'Maharashtra',
                      pincode: '',
                    });
                    setAddressModalOpen(true);
                  }}
                >
                  Add Address
                </Button>
              </div>

              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl border border-border p-3.5 flex items-start justify-between gap-3 bg-canvas/50"
                  >
                    <div className="text-sm space-y-0.5">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-ink-900">{addr.name}</p>
                        {addr.isDefault && <Badge variant="green">Default</Badge>}
                      </div>
                      <p className="text-ink-600">{addr.line1}</p>
                      <p className="text-ink-600">
                        {addr.city}, {addr.state} – {addr.pincode}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() =>
                            addressMutation.mutate({ ...addr, isDefault: true })
                          }
                          className="text-xs font-semibold text-primary-700 hover:underline px-2"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(addr);
                          addrForm.reset(addr);
                          setAddressModalOpen(true);
                        }}
                        className="text-xs font-semibold text-ink-600 hover:text-ink-900 px-1.5"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label="Delete address"
                        onClick={() => deleteAddrMutation.mutate(addr.id)}
                        className="p-1.5 rounded-lg text-ink-400 hover:text-danger hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Referral Code + Security */}
          <div className="lg:col-span-5 space-y-5">
            <Card padding="lg" className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-primary-700">
                <QrCode className="w-4 h-4" /> Your Referral Identity
              </div>
              <QrCodeSvg code={summary.referralCode} />
              <div>
                <p className="text-2xl font-extrabold text-primary-900 tracking-wider">
                  {summary.referralCode}
                </p>
                <p className="text-xs text-ink-400 mt-0.5">
                  {summary.referralLink}
                </p>
              </div>
              <div className="flex justify-center gap-2">
                <CopyButton
                  text={summary.referralCode}
                  label="Copy Code"
                  size="sm"
                />
                <CopyButton
                  text={summary.referralLink}
                  label="Copy Link"
                  variant="outline"
                  size="sm"
                />
              </div>
            </Card>

            <Card padding="lg" className="space-y-4">
              <h2 className="text-base font-bold text-ink-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary-700" /> Security
              </h2>
              <form
                onSubmit={secForm.handleSubmit(() => {
                  secForm.reset();
                  toast.success('Password changed successfully');
                })}
                className="space-y-3"
              >
                <PasswordInput
                  label="Current Password"
                  error={secForm.formState.errors.currentPassword?.message}
                  {...secForm.register('currentPassword')}
                />
                <PasswordInput
                  label="New Password"
                  error={secForm.formState.errors.newPassword?.message}
                  {...secForm.register('newPassword')}
                />
                <PasswordInput
                  label="Confirm New Password"
                  error={secForm.formState.errors.confirmPassword?.message}
                  {...secForm.register('confirmPassword')}
                />
                <Button type="submit" fullWidth size="sm">
                  Update Password
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>

      {/* Avatar Preview Modal */}
      <Modal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        title="Update Profile Photo"
        size="sm"
      >
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            {avatarPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPreview}
                alt="Preview"
                className="w-24 h-24 rounded-full object-cover border-2 border-primary-400"
              />
            ) : (
              <Avatar name={summary.name} size="xl" />
            )}
          </div>
          <label className="block">
            <span className="sr-only">Choose photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setAvatarPreview(URL.createObjectURL(file));
                  toast.success('Photo preview updated');
                }
              }}
              className="block w-full text-xs text-ink-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary-50 file:text-primary-800 hover:file:bg-primary-100"
            />
          </label>
          <Button fullWidth onClick={() => setAvatarModalOpen(false)}>
            Save Photo
          </Button>
        </div>
      </Modal>

      {/* Payout Modal (UPI / Bank Tabs) */}
      <Modal
        open={payoutModalOpen}
        onClose={() => setPayoutModalOpen(false)}
        title="Edit Payout Details"
      >
        <form onSubmit={handleSavePayout} className="space-y-4">
          <Tabs
            layoutId="payoutMethodTab"
            activeId={payoutTab}
            onChange={setPayoutTab}
            items={[
              { id: 'upi', label: 'UPI ID' },
              { id: 'bank', label: 'Bank Account' },
            ]}
          />

          {payoutTab === 'upi' ? (
            <Input
              label="Verified UPI Handle"
              value={upiValue}
              onChange={(e) => setUpiValue(e.target.value)}
              placeholder="yourname@okaxis"
              hint="Supports Google Pay, PhonePe, Paytm, and BHIM UPI IDs"
            />
          ) : (
            <div className="space-y-3">
              <Input
                label="Account Holder Name"
                value={bankHolder}
                onChange={(e) => setBankHolder(e.target.value)}
              />
              <Input
                label="Account Number"
                value={bankAcc}
                onChange={(e) => setBankAcc(e.target.value)}
              />
              <Input
                label="IFSC Code"
                value={bankIfsc}
                onChange={(e) => setBankIfsc(e.target.value)}
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setPayoutModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={profileMutation.isPending}>
              Save Payout Method
            </Button>
          </div>
        </form>
      </Modal>

      {/* Address Modal */}
      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
      >
        <form
          onSubmit={addrForm.handleSubmit((vals) =>
            addressMutation.mutate({
              ...vals,
              id: editingAddress?.id,
              isDefault: editingAddress?.isDefault ?? false,
            })
          )}
          className="space-y-3"
        >
          <Input
            label="Full Name"
            error={addrForm.formState.errors.name?.message}
            {...addrForm.register('name')}
          />
          <Input
            label="Mobile"
            error={addrForm.formState.errors.mobile?.message}
            {...addrForm.register('mobile')}
          />
          <Input
            label="Street / Village / Plot"
            error={addrForm.formState.errors.line1?.message}
            {...addrForm.register('line1')}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="City"
              error={addrForm.formState.errors.city?.message}
              {...addrForm.register('city')}
            />
            <Input
              label="State"
              error={addrForm.formState.errors.state?.message}
              {...addrForm.register('state')}
            />
          </div>
          <Input
            label="PIN Code"
            error={addrForm.formState.errors.pincode?.message}
            {...addrForm.register('pincode')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={() => setAddressModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={addressMutation.isPending}>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
