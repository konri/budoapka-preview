import { create } from 'zustand'
import { CompanyDTO as Company } from '@/apollo/queries/company.schema'

interface CompanyActions {
  setCompany: (companyData: Company) => void
  updateCompany: (companyUpdates: Partial<Company>) => void
  clearStore: () => void
}

const initialState: Company = {
  id: '',
  name: '',
  slug: '',
  portfolio: [],
  description: '',
  taxId: '',
  logo: null,
  address: '',
  city: '',
  postalCode: '',
  country: '',
  cityOperate: [],
  phone: '',
  email: '',
  website: '',
  facebook: '',
  instagram: '',
  tiktok: '',
}

type CompanyState = Company & CompanyActions

export const useCompanyStore = create<CompanyState>()((set) => ({
  ...initialState,
  setCompany: (company: Company) =>
    set((state: CompanyState) => ({ ...state, ...company })),
  updateCompany: (companyUpdates: Partial<Company>) =>
    set((state: CompanyState) => ({ ...state, ...companyUpdates })),
  clearStore: () => set(initialState),
}))
