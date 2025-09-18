import { useCallback, useEffect } from 'react'
import { useUserStore } from '@store/user'
import { useCompanyStore } from '@store/company'
import { useApolloClient } from '@apollo/client'
import {
  GET_COMPANY_DETAILS,
  GetCompanyDetailsResponse,
} from '@/apollo/queries/company.schema'
import { UserRole } from '@config/model/userRole'
import { useSubscriptionCompanyStore } from '@store/subscription'
import {
  GetMyCompanySubscriptionResponse,
  MY_COMPANY_SUBSCRIPTION,
} from '@/apollo/queries/subscription.schema'
import {useSubscription} from "@app/(withoutDrawer)/subscription/useSubscription";
import {SelectorBy} from "@app/(withoutDrawer)/subscription";

export const useCompanyDetails = () => {
  const { role } = useUserStore((state) => state)
  const setCompany = useCompanyStore((state) => state.setCompany)
  const setSubscriptionCompany = useSubscriptionCompanyStore(
    (state) => state.setSubscription,
  )
  const {getActiveSubscriptionAndUpdate} = useSubscription({
    selectorBy: SelectorBy.month,
  })
  const client = useApolloClient()

  const getOwnCompanyState = useCallback(async () => {
    console.log('pkb734 getOwnCompanyState', role)
    if (role == UserRole.OWNER) {
      try {
        const { data } = await client.query<GetCompanyDetailsResponse>({
          query: GET_COMPANY_DETAILS,
          fetchPolicy: 'no-cache',
        })
        console.log('pkb734 company data', data)
        setCompany(data.getMyCompany)
        console.log('pkb734 company data', data)
        await getActiveSubscriptionAndUpdate()
        const { data: dataMyCompanySubscription } =
          await client.query<GetMyCompanySubscriptionResponse>({
            query: MY_COMPANY_SUBSCRIPTION,
            fetchPolicy: 'no-cache',
          })
        setSubscriptionCompany(
          dataMyCompanySubscription.getMyCompanySubscription,
        )
      } catch (e) {
        console.error('pkb734 getOwnCompanyState', JSON.stringify(e))
      }
    }
  }, [role])

  useEffect(() => {
    getOwnCompanyState()
  }, [role])

  return {
    getOwnCompanyState,
  }
}
