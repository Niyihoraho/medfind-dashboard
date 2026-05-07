import * as React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Trash2, Info, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  isLoading?: boolean;
  variant?: 'danger' | 'warning' | 'info';
  confirmText?: string;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  isLoading: externalLoading = false,
  variant = 'danger',
  confirmText
}: ConfirmModalProps) {
  const [internalLoading, setInternalLoading] = React.useState(false);

  // Sync internal loading with external but ensure a minimum duration if starting
  const handleConfirm = async () => {
    setInternalLoading(true);
    const start = Date.now();
    
    // Execute the actual confirm action
    await onConfirm();
    
    // Ensure at least 600ms of loading for visual feedback
    const elapsed = Date.now() - start;
    if (elapsed < 600) {
      await new Promise(resolve => setTimeout(resolve, 600 - elapsed));
    }
    setInternalLoading(false);
  };

  const isLoading = externalLoading || internalLoading;
  
  const variants = {
    danger: {
      icon: <Trash2 className="h-6 w-6 text-red-600" />,
      bg: 'bg-red-50',
      border: 'border-red-100',
      button: 'bg-red-600 hover:bg-red-700 text-white shadow-red-200',
      accent: 'text-red-600'
    },
    warning: {
      icon: <AlertTriangle className="h-6 w-6 text-amber-600" />,
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      button: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-200',
      accent: 'text-amber-600'
    },
    info: {
      icon: <Info className="h-6 w-6 text-blue-600" />,
      bg: 'bg-blue-50',
      border: 'border-blue-100',
      button: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200',
      accent: 'text-blue-600'
    }
  };

  const v = variants[variant];

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      className="max-w-[340px] sm:max-w-[380px] overflow-hidden p-5"
    >
      <div className="flex flex-col items-center text-center">
        {/* Compact Icon Header */}
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center mb-3 border-2 border-white shadow-sm animate-in zoom-in-50 duration-300",
          v.bg
        )}>
          {React.cloneElement(v.icon as React.ReactElement<any>, { className: 'h-5 w-5' })}
        </div>

        <h2 className="text-lg font-bold text-[var(--med-deep)] mb-1">{title}</h2>
        <p className="text-[13px] text-muted-foreground mb-4 px-2 leading-relaxed">
          {description}
        </p>

        {/* Compact Warning Box */}
        <div className={cn(
          "w-full flex items-start gap-2.5 p-3 rounded-lg border mb-5 text-left animate-in slide-in-from-top-1 duration-300",
          v.bg,
          v.border
        )}>
          <AlertCircle className={cn("h-4 w-4 flex-shrink-0 mt-0.5", v.accent)} />
          <p className="text-[12px] font-medium text-gray-700 leading-snug">
            Please confirm to proceed. This action might affect associated data.
          </p>
        </div>

        <div className="flex gap-2.5 w-full">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isLoading}
            className="flex-1 h-10 text-[13px] border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            Go Back
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={isLoading}
            className={cn("flex-1 h-10 text-[13px] font-bold shadow-md transition-all active:scale-95", v.button)}
          >
            {isLoading ? (
              <div className="flex items-center">
                <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                <span>Working...</span>
              </div>
            ) : (
              confirmText || 'Confirm'
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
