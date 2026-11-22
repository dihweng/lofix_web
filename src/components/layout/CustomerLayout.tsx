import React from 'react';
import { CustomerHeader } from './CustomerHeader';
import { CustomerFooter } from './CustomerFooter';
import { ToastContainer, ToastMessage } from '../common/Toast';

interface CustomerLayoutProps {
  children: React.ReactNode;
  toasts?: ToastMessage[];
  onDismissToast?: (id: string) => void;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
  children,
  toasts = [],
  onDismissToast = () => {},
}) => {
  return (
    <div className="customer-layout min-h-screen min-h-[100dvh] flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      <CustomerHeader />
      <main className="min-w-0 flex-grow">{children}</main>
      <CustomerFooter />
      <ToastContainer toasts={toasts} onDismiss={onDismissToast} />
    </div>
  );
};
