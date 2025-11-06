import { useState, useEffect } from 'react';

interface ProposalEligibilityData {
  canSubmit: boolean;
  canUpdate: boolean;
  deadlinePassed: boolean;
  hasExistingProposal: boolean;
  existingProposal: {
    id: number;
    referenceNumber: number;
    createdAt: string;
  } | null;
  submitDeadline: string | null;
  tenderTitle: string;
}

interface UseProposalStatusResult {
  data: ProposalEligibilityData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProposalStatus(tenderId: string | number, supplierId: string | number): UseProposalStatusResult {
  const [data, setData] = useState<ProposalEligibilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!tenderId || !supplierId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/tenders/${tenderId}/suppliers/${supplierId}/proposal-eligibility`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch proposal eligibility');
      }
    } catch (err) {
      console.error('Error fetching proposal eligibility:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenderId, supplierId]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}