import { create } from 'zustand'
import { SubscriptionCompany } from '@/apollo/queries/subscription.schema'

interface SubscriptionCompanyActions {
  setSubscription: (data: SubscriptionCompany) => void
  updateSubscription: (data: Partial<SubscriptionCompany>) => void
  clearStore: () => void
}

interface SubscriptionCompanyFlatState extends SubscriptionCompany {
  expired: boolean
}

const initialState: SubscriptionCompanyFlatState = {
  id: '',
  plan: {
    id: '',
    name: '',
    paymentCode: '',
    amountMembers: 0,
    description: '',
    mostPopular: false,
    private: false,
  },
  startDate: '',
  endDate: '',
  expired: true,
}

type SubscriptionCompanyState = SubscriptionCompanyFlatState & SubscriptionCompanyActions

export const useSubscriptionCompanyStore = create<SubscriptionCompanyState>()(
  (set) => ({
    ...initialState,
    setSubscription: (subscriptionCompany: SubscriptionCompany) =>
      set((state: SubscriptionCompanyState) => ({
        ...state,
        ...subscriptionCompany,
        expired: new Date(subscriptionCompany.endDate) < new Date(),
      })),
    updateSubscription: (subscriptionCompany: Partial<SubscriptionCompany>) =>
      set((state: SubscriptionCompanyState) => ({
        ...state,
        ...subscriptionCompany,
        expired:
          new Date(subscriptionCompany?.endDate || state.endDate) < new Date(),
      })),
    clearStore: () => set(initialState),
  }),
)
