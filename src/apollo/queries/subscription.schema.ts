import { gql } from '@apollo/client'

export enum SubscribePlanTime {
  MONTHLY = 'MONTHLY',
  SEMI_YEAR = 'SIX_MONTH',
  ANNUALLY = 'ANNUAL',
}

export const SAVE_SUBSCRIPTION_DETAILS = gql`
  mutation UpdateSubscriptionFromStore(
    $startDate: String!
    $endDate: String!
    $firstSeen: String!
    $promoCode: String!
    $originalAppUserId: String!
    $paymentId: String!
    $store: String!
    $identifier: String!
    $autoRenewal: Boolean!
  ) {
    updateSubscriptionFromStore(
      data: {
        startDate: $startDate
        endDate: $endDate
        autoRenewal: $autoRenewal
        originalAppUserId: $originalAppUserId
        identifier: $identifier
        store: $store
        paymentId: $paymentId
        promoCode: $promoCode
        firstSeen: $firstSeen
      }
    ) {
      id
    }
  }
`

export interface ProductSubPlan {
  currency_code: string
  currencyCode: string
  description: string
  identifier: string
  price: number
  price_string: string
  priceString: string
  title: string
}

export interface SubscriptionPackage {
  identifier: string
  offeringIdentifier: string
  packageType: string
  product: ProductSubPlan
}

export const subscriptionPlans: { availablePackages: SubscriptionPackage[] } = {
  availablePackages: [
    // DEFAULT
    {
      identifier: '$rc_monthly',
      offeringIdentifier: 'Default',
      packageType: 'MONTHLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'basic_m',
        price: '19.99',
        price_string: '19.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_monthly',
      offeringIdentifier: 'Default',
      packageType: 'MONTHLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'regular_m',
        price: '29.99',
        price_string: '29.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_monthly',
      offeringIdentifier: 'Default',
      packageType: 'MONTHLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'pro_m',
        price: '39.99',
        price_string: '39.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_annual',
      offeringIdentifier: 'Default',
      packageType: 'ANNUALLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'basic_y',
        price: '129.99',
        price_string: '129.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_annual',
      offeringIdentifier: 'Default',
      packageType: 'ANNUALLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'regular_y',
        price: '149.99',
        price_string: '149.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_annual',
      offeringIdentifier: 'Default',
      packageType: 'ANNUALLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'pro_y',
        price: '169.99',
        price_string: '169.99 zł',
        title: 'Pro (Medystacja)',
      },
    },

    // extra_code

    {
      identifier: '$rc_monthly',
      offeringIdentifier: 'Default',
      packageType: 'MONTHLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'qualtrics_m',
        price: '19.99',
        price_string: '19.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_semi_annual',
      offeringIdentifier: 'Default',
      packageType: '6_MONTHS',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'qualtrics_6m',
        price: '69.99',
        price_string: '69.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
    {
      identifier: '$rc_annual',
      offeringIdentifier: 'Default',
      packageType: 'ANNUALLY',
      product: {
        currency_code: 'PLN',
        description: 'Pro access',
        identifier: 'qualtrics_y',
        price: '99.99',
        price_string: '99.99 zł',
        title: 'Pro (Medystacja)',
      },
    },
  ],
}

export const SUBSCRIPTIONS = gql`
  query {
    subscriptionPlans {
      id
      paymentCode
      amountMembers
      description
      name
      mostPopular
      private
    }
  }
`

export interface SubscriptionPlan {
  id: string
  paymentCode: string
  amountMembers: number
  description: string
  name: string
  mostPopular: boolean
  private: boolean
}

export interface GetSubscriptionPlansResponse {
  subscriptionPlans: SubscriptionPlan[]
}
export const MY_COMPANY_SUBSCRIPTION = gql`
  query {
    getMyCompanySubscription {
      id
      store
      plan {
        id
        name
        amountMembers
        description
        mostPopular
        private
      }
      startDate
      endDate
    }
  }
`

export interface SubscriptionCompany {
  id: string
  startDate: string
  endDate: string
  plan: SubscriptionPlan
  store?: 'STRIPE' | 'GOOGLE_PLAY' | 'APPLE_STORE' | 'free'
}

export interface GetMyCompanySubscriptionResponse {
  getMyCompanySubscription: SubscriptionCompany
}

export const SET_FREE_PLAN = gql`
  mutation {
    setFreePlan {
      id
      startDate
      endDate
    }
  }
`

export const ENTERPRISE_FORM_REQUEST = gql`
  mutation EnterpriseFormRequest(
    $name: String!
    $surname: String!
    $company: String!
    $email: String!
    $mobile: String!
    $amountProjects: Int!
    $amountUsers: Int!
    $message: String!
  ) {
    enterpriseFormRequest(
      data: {
        name: $name
        surname: $surname
        company: $company
        email: $email
        mobile: $mobile
        amountProjects: $amountProjects
        amountUsers: $amountUsers
        message: $message
      }
    ) {
      id
    }
  }
`

export const RENEW_SUBSCRIPTION_REQUEST = gql`
  mutation RequestRenewSubscription(
    $projectId: String!
    $companyId: String!
    $email: String!
    $message: String!
  ) {
    requestRenewSubscription(
      data: {
        projectId: $projectId
        companyId: $companyId
        email: $email
        message: $message
      }
    ) {
      id
    }
  }
`

export interface PromoCode {
  code: string
  name: string
  description: string
  paymentCode: string
  isVoucher: boolean
}

export interface GetPlanByPromoCode {
  useCode: PromoCode
}
export const GET_PLAN_BY_PROMO_CODE = gql`
  query UseCode($code: String!) {
    useCode(code: $code) {
      code
      description
      name
      paymentCode
      isVoucher
    }
  }
`
