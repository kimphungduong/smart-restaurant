import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PaymentSelectionContent } from './payment-selection-content';

export default function PaymentSelectionPage() {
  return <PaymentSelectionContent />;
}
